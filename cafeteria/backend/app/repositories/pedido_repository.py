from datetime import datetime
from decimal import Decimal

from sqlalchemy.orm import Session, joinedload

from app.models.detalle_pedido import DetallePedido
from app.models.estado import Estado
from app.models.pedido import Pedido

ESTADO_INICIAL_ID = 1
ESTADOS_TERMINALES = {"Cerrado", "Cancelado", "Pagado"}


def get_activos(db: Session) -> list[Pedido]:
    return (
        db.query(Pedido)
        .join(Estado, Pedido.id_estado == Estado.id)
        .filter(Estado.estado.notin_(ESTADOS_TERMINALES))
        .options(
            joinedload(Pedido.mesa),
            joinedload(Pedido.estado),
        )
        .order_by(Pedido.fecha.desc(), Pedido.hora.desc())
        .all()
    )


def get_by_id_completo(db: Session, pedido_id: int) -> Pedido | None:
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


def get_by_id(db: Session, pedido_id: int) -> Pedido | None:
    return db.query(Pedido).filter(Pedido.id == pedido_id).first()


def create(
    db: Session,
    id_mesa: int,
    nombre_cliente: str,
    id_usuario: int,
    observaciones: str | None,
) -> Pedido:
    now = datetime.now()
    pedido = Pedido(
        id_mesa=id_mesa,
        nombre_cliente=nombre_cliente,
        id_usuario=id_usuario,
        observaciones=observaciones,
        fecha=now.date(),
        hora=now.time().replace(microsecond=0),
        id_estado=ESTADO_INICIAL_ID,
    )
    db.add(pedido)
    db.commit()
    db.refresh(pedido)
    return pedido


def add_detalle(
    db: Session,
    pedido_id: int,
    id_producto: int,
    cantidad: int,
    subtotal: Decimal,
) -> DetallePedido:
    detalle = DetallePedido(
        id_pedido=pedido_id,
        id_producto=id_producto,
        cantidad=cantidad,
        subtotal=subtotal,
    )
    db.add(detalle)
    db.commit()
    db.refresh(detalle)
    return detalle


def get_detalle_by_id(db: Session, detalle_id: int) -> DetallePedido | None:
    return db.query(DetallePedido).filter(DetallePedido.id == detalle_id).first()


def delete_detalle(db: Session, detalle: DetallePedido) -> None:
    db.delete(detalle)
    db.commit()


def update_estado(db: Session, pedido: Pedido, id_estado: int) -> Pedido:
    pedido.id_estado = id_estado
    db.commit()
    db.refresh(pedido)
    return pedido


def get_estado_by_nombre(db: Session, nombre: str) -> Estado | None:
    return db.query(Estado).filter(Estado.estado == nombre).first()


def update_observaciones(db: Session, pedido: Pedido, observaciones: str | None) -> Pedido:
    pedido.observaciones = observaciones
    db.commit()
    db.refresh(pedido)
    return pedido
