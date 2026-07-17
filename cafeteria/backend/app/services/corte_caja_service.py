from datetime import date
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.pago import Pago
from app.models.metodo_pago import MetodoPago
from app.repositories import corte_caja_repository, gasto_repository
from app.schemas.corte_caja import CorteCajaCreate, CorteCajaPreview, CorteCajaResponse


def _calc(db: Session, desde: date, hasta: date) -> dict:
    ventas = Decimal(str(
        db.query(func.coalesce(func.sum(Pago.total), 0))
        .filter(Pago.fecha >= desde, Pago.fecha <= hasta).scalar() or 0
    ))
    pedidos = int(
        db.query(func.count(Pago.id))
        .filter(Pago.fecha >= desde, Pago.fecha <= hasta).scalar() or 0
    )
    def _metodo(nombre):
        row = (
            db.query(func.coalesce(func.sum(Pago.total), 0))
            .join(MetodoPago, Pago.id_metodo_pago == MetodoPago.id)
            .filter(MetodoPago.metodo == nombre, Pago.fecha >= desde, Pago.fecha <= hasta)
            .scalar()
        )
        return Decimal(str(row or 0))

    gastos = gasto_repository.total_en_rango(db, desde, hasta)
    return {
        "ventas_total": ventas,
        "gastos_total": gastos,
        "ganancia": ventas - gastos,
        "pedidos_atendidos": pedidos,
        "efectivo": _metodo("Efectivo"),
        "tarjeta": _metodo("Tarjeta"),
        "transferencia": _metodo("Transferencia"),
    }


def preview(db: Session, desde: date, hasta: date) -> CorteCajaPreview:
    d = _calc(db, desde, hasta)
    return CorteCajaPreview(fecha_inicio=desde, fecha_fin=hasta, **d)


def get_all(db: Session) -> list[CorteCajaResponse]:
    return [CorteCajaResponse.model_validate(c) for c in corte_caja_repository.get_all(db)]


def create(db: Session, data: CorteCajaCreate) -> CorteCajaResponse:
    d = _calc(db, data.fecha_inicio, data.fecha_fin)
    corte = corte_caja_repository.create(
        db,
        fecha_inicio=data.fecha_inicio, fecha_fin=data.fecha_fin,
        id_usuario=data.id_usuario, **d,
    )
    return CorteCajaResponse.model_validate(corte)
