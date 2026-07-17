from datetime import date, time
from decimal import Decimal
from typing import Optional
from app.schemas.base import CafeteriaBase


class PagoBase(CafeteriaBase):
    fecha: date
    hora: time
    id_pedido: int
    subtotal: Decimal
    total: Decimal
    id_metodo_pago: int


class PagoCreate(PagoBase):
    pass


class PagoUpdate(CafeteriaBase):
    fecha: Optional[date] = None
    hora: Optional[time] = None
    id_pedido: Optional[int] = None
    subtotal: Optional[Decimal] = None
    total: Optional[Decimal] = None
    id_metodo_pago: Optional[int] = None


class PagoResponse(PagoBase):
    id: int
