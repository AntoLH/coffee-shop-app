from datetime import date, datetime
from decimal import Decimal
from sqlalchemy.orm import Session
from app.models.corte_caja import CorteCaja


def get_all(db: Session) -> list[CorteCaja]:
    return db.query(CorteCaja).order_by(CorteCaja.created_at.desc()).all()


def get_by_id(db: Session, corte_id: int) -> CorteCaja | None:
    return db.query(CorteCaja).filter(CorteCaja.id == corte_id).first()


def create(
    db: Session,
    fecha_inicio: date, fecha_fin: date,
    ventas_total: Decimal, gastos_total: Decimal, ganancia: Decimal,
    pedidos_atendidos: int, efectivo: Decimal, tarjeta: Decimal,
    transferencia: Decimal, id_usuario: int,
) -> CorteCaja:
    corte = CorteCaja(
        fecha_inicio=fecha_inicio, fecha_fin=fecha_fin,
        ventas_total=ventas_total, gastos_total=gastos_total, ganancia=ganancia,
        pedidos_atendidos=pedidos_atendidos, efectivo=efectivo,
        tarjeta=tarjeta, transferencia=transferencia,
        id_usuario=id_usuario, created_at=datetime.now(),
    )
    db.add(corte)
    db.commit()
    db.refresh(corte)
    return corte
