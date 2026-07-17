from datetime import datetime
from decimal import Decimal

from sqlalchemy.orm import Session, joinedload

from app.models.detalle_pedido import DetallePedido
from app.models.estado import Estado
from app.models.pago import Pago
from app.models.pedido import Pedido


def get_pedidos_listos(db: Session) -> list[Pedido]:
    return (
        db.query(Pedido)
        .join(Estado, Pedido.id_estado == Estado.id)
        .filter(Estado.estado == "Listo")
        .options(
            joinedload(Pedido.mesa),
            joinedload(Pedido.estado),
            joinedload(Pedido.detalles).joinedload(DetallePedido.producto),
        )
        .order_by(Pedido.fecha.asc(), Pedido.hora.asc())
        .all()
    )


def get_pedido_completo(db: Session, pedido_id: int) -> Pedido | None:
    return (
        db.query(Pedido)
        .options(
            joinedload(Pedido.mesa),
            joinedload(Pedido.estado),
            joinedload(Pedido.detalles).joinedload(DetallePedido.producto),
        )
        .filter(Pedido.id == pedido_id)
        .first()
    )


def get_estado_by_nombre(db: Session, nombre: str) -> Estado | None:
    return db.query(Estado).filter(Estado.estado == nombre).first()


def cobrar(
    db: Session,
    pedido: Pedido,
    id_metodo_pago: int,
    subtotal: Decimal,
    total: Decimal,
    id_estado_pagado: int,
) -> Pago:
    now = datetime.now()
    pago = Pago(
        fecha=now.date(),
        hora=now.time().replace(microsecond=0),
        id_pedido=pedido.id,
        subtotal=subtotal,
        total=total,
        id_metodo_pago=id_metodo_pago,
    )
    db.add(pago)
    pedido.id_estado = id_estado_pagado
    db.commit()
    db.refresh(pago)
    return pago
