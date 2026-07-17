from sqlalchemy.orm import Session, joinedload
from app.models.receta import Receta
from app.schemas.receta import RecetaCreate, RecetaUpdate


def get_all(db: Session) -> list[Receta]:
    return (
        db.query(Receta)
        .options(joinedload(Receta.ingrediente), joinedload(Receta.producto))
        .all()
    )


def get_by_producto(db: Session, id_producto: int) -> list[Receta]:
    return (
        db.query(Receta)
        .options(joinedload(Receta.ingrediente))
        .filter(Receta.id_producto == id_producto)
        .all()
    )


def get_by_id(db: Session, rec_id: int) -> Receta | None:
    return db.query(Receta).filter(Receta.id == rec_id).first()


def create(db: Session, data: RecetaCreate) -> Receta:
    obj = Receta(**data.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


def update(db: Session, obj: Receta, data: RecetaUpdate) -> Receta:
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj


def delete(db: Session, rec_id: int) -> bool:
    obj = get_by_id(db, rec_id)
    if not obj:
        return False
    db.delete(obj)
    db.commit()
    return True


def delete_by_producto(db: Session, id_producto: int) -> None:
    db.query(Receta).filter(Receta.id_producto == id_producto).delete()
    db.commit()
