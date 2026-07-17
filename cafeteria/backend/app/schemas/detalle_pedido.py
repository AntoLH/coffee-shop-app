from decimal import Decimal
from typing import Optional
from app.schemas.base import CafeteriaBase


class DetallePedidoBase(CafeteriaBase):
    id_producto: int
    id_pedido: int
    cantidad: int
    subtotal: Decimal


class DetallePedidoCreate(DetallePedidoBase):
    pass


class DetallePedidoUpdate(CafeteriaBase):
    id_producto: Optional[int] = None
    id_pedido: Optional[int] = None
    cantidad: Optional[int] = None
    subtotal: Optional[Decimal] = None


class DetallePedidoResponse(DetallePedidoBase):
    id: int
