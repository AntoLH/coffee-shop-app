from datetime import date
from decimal import Decimal

from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.models.detalle_pedido import DetallePedido
from app.models.ingrediente import Ingrediente
from app.models.inventario import Inventario
from app.models.metodo_pago import MetodoPago
from app.models.pago import Pago
from app.models.pedido import Pedido
from app.models.producto import Producto
from app.models.unidad_medida import UnidadMedida
from app.schemas.reporte import (
    IngredienteStockItem,
    ProductoTopItem,
    ReporteInventario,
    ReporteProductos,
    ReporteVentas,
    VentaLineItem,
)


def get_reporte_ventas(db: Session, desde: date, hasta: date) -> ReporteVentas:
    pagos = (
        db.query(Pago)
        .join(Pago.pedido)
        .join(Pago.metodo_pago)
        .options(
            joinedload(Pago.pedido).joinedload(Pedido.mesa),
            joinedload(Pago.pedido).joinedload(Pedido.detalles).joinedload(DetallePedido.producto),
            joinedload(Pago.metodo_pago),
        )
        .filter(Pago.fecha >= desde, Pago.fecha <= hasta)
        .order_by(Pago.fecha.desc(), Pago.hora.desc())
        .all()
    )

    ventas = []
    total_sum = Decimal("0")
    for p in pagos:
        items = [
            f"{d.cantidad}x {d.producto.nombre}"
            for d in p.pedido.detalles
        ]
        ventas.append(VentaLineItem(
            id_pago=p.id,
            id_pedido=p.id_pedido,
            fecha=p.fecha,
            num_mesa=p.pedido.mesa.num_mesa,
            nombre_cliente=p.pedido.nombre_cliente,
            total=p.total,
            metodo_pago=p.metodo_pago.metodo,
            items=items,
        ))
        total_sum += p.total

    return ReporteVentas(
        desde=desde,
        hasta=hasta,
        total_ventas=total_sum,
        total_pedidos=len(pagos),
        ventas=ventas,
    )


def get_reporte_productos(db: Session, desde: date, hasta: date) -> ReporteProductos:
    rows = (
        db.query(
            Producto,
            func.sum(DetallePedido.cantidad).label("cantidad_vendida"),
            func.sum(DetallePedido.subtotal).label("total_ventas"),
        )
        .join(DetallePedido, DetallePedido.id_producto == Producto.id)
        .join(Pedido, Pedido.id == DetallePedido.id_pedido)
        .join(Pago, Pago.id_pedido == Pedido.id)
        .filter(Pago.fecha >= desde, Pago.fecha <= hasta)
        .group_by(Producto.id)
        .order_by(func.sum(DetallePedido.cantidad).desc())
        .all()
    )

    productos = [
        ProductoTopItem(
            id_producto=prod.id,
            nombre=prod.nombre,
            categoria=prod.categoria,
            cantidad_vendida=int(cant),
            total_ventas=Decimal(str(total)),
        )
        for prod, cant, total in rows
    ]

    return ReporteProductos(desde=desde, hasta=hasta, productos=productos)


def get_reporte_inventario(db: Session) -> ReporteInventario:
    today = date.today()
    rows = (
        db.query(
            Ingrediente,
            func.sum(Inventario.cantidad_producto).label("stock_total"),
            func.count(Inventario.id).label("entradas"),
            UnidadMedida.unidad,
        )
        .join(Inventario, Inventario.id_ingrediente == Ingrediente.id, isouter=True)
        .join(UnidadMedida, UnidadMedida.id == Inventario.id_unidad_medida, isouter=True)
        .filter(
            (Inventario.fecha_caducidad == None) | (Inventario.fecha_caducidad >= today)
        )
        .group_by(Ingrediente.id, UnidadMedida.unidad)
        .order_by(Ingrediente.nombre)
        .all()
    )

    ingredientes = [
        IngredienteStockItem(
            id_ingrediente=ing.id,
            nombre=ing.nombre,
            stock_total=Decimal(str(stock or 0)),
            unidad=unidad or "",
            entradas=int(entradas or 0),
        )
        for ing, stock, entradas, unidad in rows
    ]

    return ReporteInventario(fecha_consulta=today, ingredientes=ingredientes)
