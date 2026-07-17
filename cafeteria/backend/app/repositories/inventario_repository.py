from datetime import date
from sqlalchemy.orm import Session, joinedload
from app.models.inventario import Inventario
from app.schemas.inventario import InventarioCreate, InventarioUpdate


def get_all(db: Session) -> list[Inventario]:
    return (
        db.query(Inventario)
        .options(joinedload(Inventario.ingrediente), joinedload(Inventario.unidad_medida))
        .order_by(Inventario.id_ingrediente, Inventario.fecha_entrada)
        .all()
    )


def get_by_id(db: Session, inv_id: int) -> Inventario | None:
    return (
        db.query(Inventario)
        .options(joinedload(Inventario.ingrediente), joinedload(Inventario.unidad_medida))
        .filter(Inventario.id == inv_id)
        .first()
    )


def get_by_ingrediente_asc(db: Session, id_ingrediente: int) -> list[Inventario]:
    # regresa los mas viejos primero para descontar bien
    hoy = date.today()
    return (
        db.query(Inventario)
        .filter(
            Inventario.id_ingrediente == id_ingrediente,
            Inventario.cantidad_producto > 0,
            Inventario.fecha_caducidad >= hoy,
        )
        .order_by(Inventario.fecha_entrada.asc())
        .all()
    )


def create(db: Session, data: InventarioCreate) -> Inventario:
    obj = Inventario(**data.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return get_by_id(db, obj.id)


def update(db: Session, obj: Inventario, data: InventarioUpdate) -> Inventario:
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return get_by_id(db, obj.id)


def delete(db: Session, inv_id: int) -> bool:
    obj = db.query(Inventario).filter(Inventario.id == inv_id).first()
    if not obj:
        return False
    db.delete(obj)
    db.commit()
    return True
