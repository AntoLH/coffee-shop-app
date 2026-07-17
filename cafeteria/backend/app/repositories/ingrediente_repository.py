from sqlalchemy.orm import Session
from app.models.ingrediente import Ingrediente
from app.schemas.ingrediente import IngredienteCreate, IngredienteUpdate


def get_all(db: Session) -> list[Ingrediente]:
    return db.query(Ingrediente).order_by(Ingrediente.nombre).all()


def get_by_id(db: Session, ing_id: int) -> Ingrediente | None:
    return db.query(Ingrediente).filter(Ingrediente.id == ing_id).first()


def create(db: Session, data: IngredienteCreate) -> Ingrediente:
    obj = Ingrediente(nombre=data.nombre)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


def update(db: Session, obj: Ingrediente, data: IngredienteUpdate) -> Ingrediente:
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj


def delete(db: Session, ing_id: int) -> bool:
    obj = get_by_id(db, ing_id)
    if not obj:
        return False
    db.delete(obj)
    db.commit()
    return True
