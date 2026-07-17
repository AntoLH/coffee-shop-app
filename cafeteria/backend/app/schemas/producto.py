from decimal import Decimal
from typing import Optional
from app.schemas.base import CafeteriaBase


class ProductoBase(CafeteriaBase):
    nombre: str
    precio: Decimal
    descripcion: Optional[str] = None
    categoria: Optional[str] = None


class ProductoCreate(ProductoBase):
    imagen_url: Optional[str] = None
    activo: bool = True


class ProductoUpdate(CafeteriaBase):
    nombre: Optional[str] = None
    precio: Optional[Decimal] = None
    descripcion: Optional[str] = None
    categoria: Optional[str] = None
    imagen_url: Optional[str] = None
    activo: Optional[bool] = None


class ProductoResponse(ProductoBase):
    id: int
    imagen_url: Optional[str] = None
    activo: bool = True
