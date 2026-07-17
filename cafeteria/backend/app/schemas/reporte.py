from datetime import date
from decimal import Decimal
from typing import Optional
from app.schemas.base import CafeteriaBase


class VentaLineItem(CafeteriaBase):
    id_pago: int
    id_pedido: int
    fecha: date
    num_mesa: int
    nombre_cliente: str
    total: Decimal
    metodo_pago: str
    items: list[str]


class ProductoTopItem(CafeteriaBase):
    id_producto: int
    nombre: str
    categoria: Optional[str]
    cantidad_vendida: int
    total_ventas: Decimal


class IngredienteStockItem(CafeteriaBase):
    id_ingrediente: int
    nombre: str
    stock_total: Decimal
    unidad: str
    entradas: int


class ReporteVentas(CafeteriaBase):
    desde: date
    hasta: date
    total_ventas: Decimal
    total_pedidos: int
    ventas: list[VentaLineItem]


class ReporteProductos(CafeteriaBase):
    desde: date
    hasta: date
    productos: list[ProductoTopItem]


class ReporteInventario(CafeteriaBase):
    fecha_consulta: date
    ingredientes: list[IngredienteStockItem]
