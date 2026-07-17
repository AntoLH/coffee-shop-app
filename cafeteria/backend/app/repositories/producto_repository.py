from sqlalchemy.orm import Session

from app.models.producto import Producto
from app.schemas.producto import ProductoCreate, ProductoUpdate


def get_all(db: Session) -> list[Producto]:
    """Returns only active products — used by mesero catalog."""
    return db.query(Producto).filter(Producto.activo == True).order_by(Producto.nombre).all()


def get_all_admin(db: Session) -> list[Producto]:
    """Returns all products including inactive — used by admin CRUD."""
    return db.query(Producto).order_by(Producto.nombre).all()


def get_by_id(db: Session, producto_id: int) -> Producto | None:
    return db.query(Producto).filter(Producto.id == producto_id).first()


def create(db: Session, data: ProductoCreate) -> Producto:
    producto = Producto(**data.model_dump())
    db.add(producto)
    db.commit()
    db.refresh(producto)
    return producto


def update(db: Session, producto: Producto, data: ProductoUpdate) -> Producto:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(producto, field, value)
    db.commit()
    db.refresh(producto)
    return producto


def set_activo(db: Session, producto: Producto, activo: bool) -> Producto:
    producto.activo = activo
    db.commit()
    db.refresh(producto)
    return producto


def set_imagen(db: Session, producto: Producto, imagen_url: str) -> Producto:
    producto.imagen_url = imagen_url
    db.commit()
    db.refresh(producto)
    return producto


def remove_imagen(db: Session, producto: Producto) -> Producto:
    producto.imagen_url = None
    db.commit()
    db.refresh(producto)
    return producto
