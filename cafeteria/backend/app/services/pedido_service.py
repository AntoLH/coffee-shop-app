from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.producto import Producto
from app.repositories import pedido_repository
from app.schemas.pedido import (
    AgregarProductoRequest,
    CambiarEstadoRequest,
    DetallePedidoInfo,
    ObservacionesRequest,
    PedidoActivoResponse,
    PedidoCompletoResponse,
    PedidoNuevoRequest,
    PedidoResponse,
)


def _pedido_not_found() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pedido no encontrado")


def build_pedido_completo(p) -> PedidoCompletoResponse:
    from decimal import Decimal
    detalles = [
        DetallePedidoInfo(
            id=d.id,
            id_producto=d.id_producto,
            nombre_producto=d.producto.nombre,
            cantidad=d.cantidad,
            subtotal=d.subtotal,
        )
        for d in p.detalles
    ]
    total = sum((d.subtotal for d in p.detalles), Decimal("0"))
    return PedidoCompletoResponse(
        id=p.id,
        id_mesa=p.id_mesa,
        num_mesa=p.mesa.num_mesa,
        nombre_cliente=p.nombre_cliente,
        fecha=p.fecha,
        hora=p.hora,
        observaciones=p.observaciones,
        id_estado=p.id_estado,
        estado=p.estado.estado,
        id_usuario=p.id_usuario,
        detalles=detalles,
        total=total,
    )


def crear(db: Session, data: PedidoNuevoRequest) -> PedidoResponse:
    pedido = pedido_repository.create(
        db,
        id_mesa=data.id_mesa,
        nombre_cliente=data.nombre_cliente,
        id_usuario=data.id_usuario,
        observaciones=data.observaciones,
    )
    return PedidoResponse.model_validate(pedido)


def get_activos(db: Session) -> list[PedidoActivoResponse]:
    pedidos = pedido_repository.get_activos(db)
    return [
        PedidoActivoResponse(
            id=p.id,
            id_mesa=p.id_mesa,
            num_mesa=p.mesa.num_mesa,
            nombre_cliente=p.nombre_cliente,
            fecha=p.fecha,
            hora=p.hora,
            observaciones=p.observaciones,
            id_estado=p.id_estado,
            estado=p.estado.estado,
        )
        for p in pedidos
    ]


def get_completo(db: Session, pedido_id: int) -> PedidoCompletoResponse:
    p = pedido_repository.get_by_id_completo(db, pedido_id)
    if not p:
        raise _pedido_not_found()

    return build_pedido_completo(p)


def agregar_producto(
    db: Session, pedido_id: int, data: AgregarProductoRequest
) -> DetallePedidoInfo:
    pedido = pedido_repository.get_by_id(db, pedido_id)
    if not pedido:
        raise _pedido_not_found()

    producto = db.query(Producto).filter(Producto.id == data.id_producto).first()
    if not producto:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Producto no encontrado")

    subtotal = producto.precio * data.cantidad
    detalle = pedido_repository.add_detalle(
        db, pedido_id, data.id_producto, data.cantidad, subtotal
    )

    return DetallePedidoInfo(
        id=detalle.id,
        id_producto=detalle.id_producto,
        nombre_producto=producto.nombre,
        cantidad=detalle.cantidad,
        subtotal=detalle.subtotal,
    )


def cambiar_estado(
    db: Session, pedido_id: int, data: CambiarEstadoRequest
) -> PedidoResponse:
    pedido = pedido_repository.get_by_id(db, pedido_id)
    if not pedido:
        raise _pedido_not_found()

    pedido = pedido_repository.update_estado(db, pedido, data.id_estado)
    return PedidoResponse.model_validate(pedido)


def eliminar_producto(db: Session, pedido_id: int, detalle_id: int) -> None:
    pedido = pedido_repository.get_by_id(db, pedido_id)
    if not pedido:
        raise _pedido_not_found()

    detalle = pedido_repository.get_detalle_by_id(db, detalle_id)
    if not detalle or detalle.id_pedido != pedido_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Detalle no encontrado en este pedido",
        )

    pedido_repository.delete_detalle(db, detalle)


def update_observaciones(db: Session, pedido_id: int, data: ObservacionesRequest) -> PedidoResponse:
    pedido = pedido_repository.get_by_id(db, pedido_id)
    if not pedido:
        raise _pedido_not_found()
    pedido = pedido_repository.update_observaciones(db, pedido, data.observaciones)
    return PedidoResponse.model_validate(pedido)


def enviar_a_cocina(db: Session, pedido_id: int) -> PedidoResponse:
    pedido = pedido_repository.get_by_id(db, pedido_id)
    if not pedido:
        raise _pedido_not_found()

    estado = pedido_repository.get_estado_by_nombre(db, "En Preparación")
    if not estado:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Estado 'En Preparación' no encontrado en catálogo",
        )

    pedido = pedido_repository.update_estado(db, pedido, estado.id)
    return PedidoResponse.model_validate(pedido)
