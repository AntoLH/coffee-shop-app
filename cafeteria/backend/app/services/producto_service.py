from sqlalchemy.orm import Session

from app.repositories import producto_repository
from app.schemas.producto import ProductoCreate, ProductoResponse, ProductoUpdate


def get_all(db: Session) -> list[ProductoResponse]:
    return producto_repository.get_all(db)


def get_all_admin(db: Session) -> list[ProductoResponse]:
    return producto_repository.get_all_admin(db)


def get_by_id(db: Session, producto_id: int):
    return producto_repository.get_by_id(db, producto_id)


def create(db: Session, data: ProductoCreate) -> ProductoResponse:
    return producto_repository.create(db, data)


def update(db: Session, producto_id: int, data: ProductoUpdate):
    producto = producto_repository.get_by_id(db, producto_id)
    if not producto:
        return None
    return producto_repository.update(db, producto, data)


def set_activo(db: Session, producto_id: int, activo: bool):
    producto = producto_repository.get_by_id(db, producto_id)
    if not producto:
        return None
    return producto_repository.set_activo(db, producto, activo)
