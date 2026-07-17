from datetime import date
from decimal import Decimal
from typing import Optional
from app.schemas.base import CafeteriaBase


class InventarioBase(CafeteriaBase):
    id_ingrediente: int
    cantidad_producto: Decimal
    fecha_entrada: date
    fecha_caducidad: date
    id_unidad_medida: int


class InventarioCreate(InventarioBase):
    pass


class InventarioUpdate(CafeteriaBase):
    id_ingrediente: Optional[int] = None
    cantidad_producto: Optional[Decimal] = None
    fecha_entrada: Optional[date] = None
    fecha_caducidad: Optional[date] = None
    id_unidad_medida: Optional[int] = None


class InventarioResponse(InventarioBase):
    id: int


class InventarioDetalleResponse(InventarioBase):
    id: int
    nombre_ingrediente: str
    unidad: str


class ProductoStockItem(CafeteriaBase):
    id: int
    nombre: str
    precio: Decimal
    imagen_url: Optional[str] = None
    tiene_receta: bool
    stock_calculado: Optional[int] = None
    ingredientes_criticos: list[str] = []
