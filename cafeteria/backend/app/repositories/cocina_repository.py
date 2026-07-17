from sqlalchemy.orm import Session, joinedload

from app.models.detalle_pedido import DetallePedido
from app.models.estado import Estado
from app.models.pedido import Pedido

ESTADOS_COCINA = {"Pendiente", "En Preparación"}


def get_pedidos_cocina(db: Session) -> list[Pedido]:
    return (
        db.query(Pedido)
        .join(Estado, Pedido.id_estado == Estado.id)
        .filter(Estado.estado.in_(ESTADOS_COCINA))
        .options(
            joinedload(Pedido.mesa),
            joinedload(Pedido.estado),
            joinedload(Pedido.detalles).joinedload(DetallePedido.producto),
        )
        .order_by(Pedido.fecha.asc(), Pedido.hora.asc())
        .all()
    )


def get_estado_by_nombre(db: Session, nombre: str) -> Estado | None:
    return db.query(Estado).filter(Estado.estado == nombre).first()
