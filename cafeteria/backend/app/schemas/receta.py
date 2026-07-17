from decimal import Decimal
from typing import Optional
from app.schemas.base import CafeteriaBase


class RecetaBase(CafeteriaBase):
    id_producto: int
    id_ingrediente: int
    cantidad: Decimal


class RecetaCreate(RecetaBase):
    pass


class RecetaUpdate(CafeteriaBase):
    id_producto: Optional[int] = None
    id_ingrediente: Optional[int] = None
    cantidad: Optional[Decimal] = None


class RecetaResponse(RecetaBase):
    id: int


class RecetaDetalleResponse(RecetaResponse):
    nombre_ingrediente: str
    unidad: Optional[str] = None
