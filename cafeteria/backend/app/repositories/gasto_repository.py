from datetime import date
from decimal import Decimal
from sqlalchemy.orm import Session
from app.models.gasto import Gasto


def get_all(db: Session, desde: date | None = None, hasta: date | None = None) -> list[Gasto]:
    q = db.query(Gasto)
    if desde:
        q = q.filter(Gasto.fecha >= desde)
    if hasta:
        q = q.filter(Gasto.fecha <= hasta)
    return q.order_by(Gasto.fecha.desc()).all()


def get_by_id(db: Session, gasto_id: int) -> Gasto | None:
    return db.query(Gasto).filter(Gasto.id == gasto_id).first()


def create(db: Session, concepto: str, categoria: str, monto: Decimal,
           fecha: date, observaciones: str | None, id_usuario: int) -> Gasto:
    gasto = Gasto(
        concepto=concepto, categoria=categoria, monto=monto,
        fecha=fecha, observaciones=observaciones, id_usuario=id_usuario,
    )
    db.add(gasto)
    db.commit()
    db.refresh(gasto)
    return gasto


def update(db: Session, gasto: Gasto, **kwargs) -> Gasto:
    for key, value in kwargs.items():
        if value is not None:
            setattr(gasto, key, value)
    db.commit()
    db.refresh(gasto)
    return gasto


def delete(db: Session, gasto: Gasto) -> None:
    db.delete(gasto)
    db.commit()


def total_en_rango(db: Session, desde: date, hasta: date) -> Decimal:
    from sqlalchemy import func
    v = db.query(func.coalesce(func.sum(Gasto.monto), 0)).filter(
        Gasto.fecha >= desde, Gasto.fecha <= hasta
    ).scalar()
    return Decimal(str(v or 0))
