from datetime import date, datetime
from decimal import Decimal
from app.schemas.base import CafeteriaBase


class CorteCajaPreview(CafeteriaBase):
    """Datos calculados para mostrar ANTES de guardar el corte."""
    fecha_inicio: date
    fecha_fin: date
    ventas_total: Decimal
    gastos_total: Decimal
    ganancia: Decimal
    pedidos_atendidos: int
    efectivo: Decimal
    tarjeta: Decimal
    transferencia: Decimal


class CorteCajaCreate(CafeteriaBase):
    fecha_inicio: date
    fecha_fin: date
    id_usuario: int


class CorteCajaResponse(CafeteriaBase):
    id: int
    fecha_inicio: date
    fecha_fin: date
    ventas_total: Decimal
    gastos_total: Decimal
    ganancia: Decimal
    pedidos_atendidos: int
    efectivo: Decimal
    tarjeta: Decimal
    transferencia: Decimal
    id_usuario: int
    created_at: datetime
