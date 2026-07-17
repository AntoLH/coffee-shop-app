from datetime import date
from decimal import Decimal
from typing import Optional
from app.schemas.base import CafeteriaBase

CATEGORIAS_GASTO = ["Ingredientes", "Suministros", "Servicios", "Nómina", "Otro"]


class GastoCreate(CafeteriaBase):
    concepto: str
    categoria: str
    monto: Decimal
    fecha: date
    observaciones: Optional[str] = None
    id_usuario: int


class GastoUpdate(CafeteriaBase):
    concepto: Optional[str] = None
    categoria: Optional[str] = None
    monto: Optional[Decimal] = None
    fecha: Optional[date] = None
    observaciones: Optional[str] = None


class GastoResponse(CafeteriaBase):
    id: int
    concepto: str
    categoria: str
    monto: Decimal
    fecha: date
    observaciones: Optional[str] = None
    id_usuario: int
