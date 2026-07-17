from datetime import date, time
from decimal import Decimal
from typing import Optional
from app.schemas.base import CafeteriaBase


class PedidoBase(CafeteriaBase):
    id_usuario: int
    fecha: date
    hora: time
    nombre_cliente: str
    observaciones: Optional[str] = None
    id_estado: int
    id_mesa: int


class PedidoCreate(PedidoBase):
    pass


class PedidoUpdate(CafeteriaBase):
    id_usuario: Optional[int] = None
    fecha: Optional[date] = None
    hora: Optional[time] = None
    nombre_cliente: Optional[str] = None
    observaciones: Optional[str] = None
    id_estado: Optional[int] = None
    id_mesa: Optional[int] = None


class PedidoResponse(PedidoBase):
    id: int


# schemas operacionales

class PedidoNuevoRequest(CafeteriaBase):
    id_mesa: int
    nombre_cliente: str
    id_usuario: int
    observaciones: Optional[str] = None


class ObservacionesRequest(CafeteriaBase):
    observaciones: Optional[str] = None


class AgregarProductoRequest(CafeteriaBase):
    id_producto: int
    cantidad: int


class CambiarEstadoRequest(CafeteriaBase):
    id_estado: int


class DetallePedidoInfo(CafeteriaBase):
    id: int
    id_producto: int
    nombre_producto: str
    cantidad: int
    subtotal: Decimal


class PedidoActivoResponse(CafeteriaBase):
    id: int
    id_mesa: int
    num_mesa: int
    nombre_cliente: str
    fecha: date
    hora: time
    observaciones: Optional[str] = None
    id_estado: int
    estado: str


class PedidoCompletoResponse(PedidoActivoResponse):
    id_usuario: int
    detalles: list[DetallePedidoInfo]
    total: Decimal
