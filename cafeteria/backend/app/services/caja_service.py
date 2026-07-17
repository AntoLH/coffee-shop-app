from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import caja_repository, inventario_repository, receta_repository
from app.schemas.caja import CobrarRequest, CobrarResponse
from app.schemas.pago import PagoResponse
from app.schemas.pedido import PedidoCompletoResponse
from app.services.pedido_service import build_pedido_completo


def _resolve_estado_pagado(db: Session) -> int:
    estado = caja_repository.get_estado_by_nombre(db, "Pagado")
    if not estado:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Estado 'Pagado' no encontrado en catálogo",
        )
    return estado.id


def get_pedidos_listos(db: Session) -> list[PedidoCompletoResponse]:
    pedidos = caja_repository.get_pedidos_listos(db)
    return [build_pedido_completo(p) for p in pedidos]


def get_pedido(db: Session, pedido_id: int) -> PedidoCompletoResponse:
    p = caja_repository.get_pedido_completo(db, pedido_id)
    if not p:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pedido no encontrado")
    return build_pedido_completo(p)


def cobrar(db: Session, pedido_id: int, data: CobrarRequest) -> CobrarResponse:
    p = caja_repository.get_pedido_completo(db, pedido_id)
    if not p:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pedido no encontrado")

    subtotal: Decimal = sum(d.subtotal for d in p.detalles)
    total: Decimal = subtotal

    id_estado_pagado = _resolve_estado_pagado(db)

    pago = caja_repository.cobrar(
        db,
        pedido=p,
        id_metodo_pago=data.id_metodo_pago,
        subtotal=subtotal,
        total=total,
        id_estado_pagado=id_estado_pagado,
    )

    _deducir_ingredientes(db, p)

    return CobrarResponse(
        pago=PagoResponse.model_validate(pago),
        id_estado_nuevo=id_estado_pagado,
    )


def _deducir_ingredientes(db: Session, pedido) -> None:
    for detalle in pedido.detalles:
        recetas = receta_repository.get_by_producto(db, detalle.id_producto)
        for receta in recetas:
            cantidad_a_descontar = receta.cantidad * detalle.cantidad
            entradas = inventario_repository.get_by_ingrediente_asc(db, receta.id_ingrediente)
            for entrada in entradas:
                if cantidad_a_descontar <= 0:
                    break
                if entrada.cantidad_producto >= cantidad_a_descontar:
                    entrada.cantidad_producto -= cantidad_a_descontar
                    cantidad_a_descontar = Decimal("0")
                else:
                    cantidad_a_descontar -= entrada.cantidad_producto
                    entrada.cantidad_producto = Decimal("0")
    db.commit()
