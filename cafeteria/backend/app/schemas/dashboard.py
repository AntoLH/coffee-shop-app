from decimal import Decimal
from typing import Optional
from app.schemas.base import CafeteriaBase


class PagoMetodoItem(CafeteriaBase):
    metodo: str
    total: Decimal
    count: int


class VentaDiaItem(CafeteriaBase):
    fecha: str
    total: Decimal


class VentaHoraItem(CafeteriaBase):
    hora: int
    total: Decimal
    count: int


class ProductoTopItem(CafeteriaBase):
    nombre: str
    total_vendido: int
    ingresos: Decimal


class PedidosEstadoItem(CafeteriaBase):
    estado: str
    count: int


class DashboardResumen(CafeteriaBase):
    # Ventas del rango seleccionado
    total_ventas: Decimal
    total_pedidos_cobrados: int
    ticket_promedio: Decimal
    ticket_maximo: Decimal
    ticket_minimo: Decimal

    # Totales fijos (siempre se calculan)
    ventas_hoy: Decimal
    ventas_semana: Decimal
    ventas_mes: Decimal

    # Pagos
    pagos_por_metodo: list[PagoMetodoItem]

    # Temporal
    ventas_por_dia: list[VentaDiaItem]
    ventas_por_hora: list[VentaHoraItem]

    # Estados
    pedidos_por_estado: list[PedidosEstadoItem]

    # Productos
    productos_top: list[ProductoTopItem]
    productos_bottom: list[ProductoTopItem]
    productos_criticos_count: int
    productos_agotados_count: int

    # Mesas
    mesas_libres: int
    mesas_ocupadas: int


class ComparacionDiaItem(CafeteriaBase):
    fecha: str
    ventas: Decimal
    gastos: Decimal


class DashboardFinanciero(CafeteriaBase):
    total_ventas: Decimal
    total_gastos: Decimal
    ganancia: Decimal
    ticket_promedio: Decimal
    pedidos_cobrados: int
    comparacion_por_dia: list[ComparacionDiaItem]
