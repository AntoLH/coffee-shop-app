from datetime import date, timedelta
from decimal import Decimal

from sqlalchemy.orm import Session
from sqlalchemy import extract, func

from app.models.pago import Pago
from app.models.pedido import Pedido
from app.models.estado import Estado
from app.models.mesa import Mesa
from app.models.detalle_pedido import DetallePedido
from app.models.producto import Producto
from app.models.metodo_pago import MetodoPago
from app.models.gasto import Gasto
from app.schemas.dashboard import (
    ComparacionDiaItem,
    DashboardFinanciero,
    DashboardResumen,
    PagoMetodoItem,
    VentaDiaItem,
    VentaHoraItem,
    ProductoTopItem,
    PedidosEstadoItem,
)
from app.services import inventario_service

_ESTADOS_ACTIVOS = {"Pendiente", "En Preparación", "Listo"}


def _ventas_total(db: Session, desde: date, hasta: date) -> Decimal:
    v = db.query(func.coalesce(func.sum(Pago.total), 0)).filter(
        Pago.fecha >= desde, Pago.fecha <= hasta
    ).scalar()
    return Decimal(str(v or 0))


def get_financiero(db: Session, desde: date, hasta: date) -> DashboardFinanciero:
    total_ventas = _ventas_total(db, desde, hasta)
    pedidos_cobrados = db.query(func.count(Pago.id)).filter(
        Pago.fecha >= desde, Pago.fecha <= hasta
    ).scalar() or 0
    ticket_promedio = total_ventas / pedidos_cobrados if pedidos_cobrados > 0 else Decimal("0")

    total_gastos = Decimal(str(
        db.query(func.coalesce(func.sum(Gasto.monto), 0))
        .filter(Gasto.fecha >= desde, Gasto.fecha <= hasta)
        .scalar() or 0
    ))

    # comparativo diario
    ventas_dia = {
        str(r.fecha): Decimal(str(r.total))
        for r in (
            db.query(Pago.fecha, func.coalesce(func.sum(Pago.total), 0).label("total"))
            .filter(Pago.fecha >= desde, Pago.fecha <= hasta)
            .group_by(Pago.fecha)
            .all()
        )
    }
    gastos_dia = {
        str(r.fecha): Decimal(str(r.total))
        for r in (
            db.query(Gasto.fecha, func.coalesce(func.sum(Gasto.monto), 0).label("total"))
            .filter(Gasto.fecha >= desde, Gasto.fecha <= hasta)
            .group_by(Gasto.fecha)
            .all()
        )
    }
    all_fechas = sorted(set(list(ventas_dia.keys()) + list(gastos_dia.keys())))
    comparacion = [
        ComparacionDiaItem(
            fecha=f,
            ventas=ventas_dia.get(f, Decimal("0")),
            gastos=gastos_dia.get(f, Decimal("0")),
        )
        for f in all_fechas
    ]

    return DashboardFinanciero(
        total_ventas=total_ventas,
        total_gastos=total_gastos,
        ganancia=total_ventas - total_gastos,
        ticket_promedio=ticket_promedio,
        pedidos_cobrados=pedidos_cobrados,
        comparacion_por_dia=comparacion,
    )


def get_resumen(db: Session, desde: date, hasta: date) -> DashboardResumen:
    hoy = date.today()

    # ventas del rango
    ventas_total = _ventas_total(db, desde, hasta)
    pedidos_cobrados = db.query(func.count(Pago.id)).filter(
        Pago.fecha >= desde, Pago.fecha <= hasta
    ).scalar() or 0

    ticket_promedio = Decimal(ventas_total) / pedidos_cobrados if pedidos_cobrados > 0 else Decimal("0")
    ticket_maximo = Decimal(str(
        db.query(func.coalesce(func.max(Pago.total), 0)).filter(
            Pago.fecha >= desde, Pago.fecha <= hasta
        ).scalar() or 0
    ))
    ticket_minimo = Decimal(str(
        db.query(func.coalesce(func.min(Pago.total), 0)).filter(
            Pago.fecha >= desde, Pago.fecha <= hasta
        ).scalar() or 0
    ))

    # totales fijos
    ventas_hoy = _ventas_total(db, hoy, hoy)
    ventas_semana = _ventas_total(db, hoy - timedelta(days=6), hoy)
    ventas_mes = _ventas_total(db, hoy.replace(day=1), hoy)

    # pagos por metodo
    pagos_rows = (
        db.query(
            MetodoPago.metodo,
            func.coalesce(func.sum(Pago.total), 0).label("total"),
            func.count(Pago.id).label("count"),
        )
        .join(MetodoPago, Pago.id_metodo_pago == MetodoPago.id)
        .filter(Pago.fecha >= desde, Pago.fecha <= hasta)
        .group_by(MetodoPago.metodo)
        .all()
    )
    pagos_por_metodo = [
        PagoMetodoItem(metodo=r.metodo, total=Decimal(str(r.total)), count=r.count)
        for r in pagos_rows
    ]

    # ventas por dia
    dia_rows = (
        db.query(Pago.fecha, func.coalesce(func.sum(Pago.total), 0).label("total"))
        .filter(Pago.fecha >= desde, Pago.fecha <= hasta)
        .group_by(Pago.fecha)
        .order_by(Pago.fecha)
        .all()
    )
    ventas_por_dia = [VentaDiaItem(fecha=str(r.fecha), total=Decimal(str(r.total))) for r in dia_rows]

    # ventas por hora
    hora_rows = (
        db.query(
            extract("hour", Pago.hora).label("hora"),
            func.coalesce(func.sum(Pago.total), 0).label("total"),
            func.count(Pago.id).label("count"),
        )
        .filter(Pago.fecha >= desde, Pago.fecha <= hasta)
        .group_by(extract("hour", Pago.hora))
        .order_by(extract("hour", Pago.hora))
        .all()
    )
    ventas_por_hora = [
        VentaHoraItem(hora=int(r.hora), total=Decimal(str(r.total)), count=r.count)
        for r in hora_rows
    ]

    # pedidos por estado
    estado_rows = (
        db.query(Estado.estado, func.count(Pedido.id).label("count"))
        .join(Pedido, Pedido.id_estado == Estado.id)
        .group_by(Estado.estado)
        .all()
    )
    pedidos_por_estado = [PedidosEstadoItem(estado=r.estado, count=r.count) for r in estado_rows]

    # top productos
    def _top_rows(desc: bool):
        order = func.sum(DetallePedido.cantidad).desc() if desc else func.sum(DetallePedido.cantidad).asc()
        return (
            db.query(
                Producto.nombre,
                func.sum(DetallePedido.cantidad).label("total_vendido"),
                func.coalesce(func.sum(DetallePedido.subtotal), 0).label("ingresos"),
            )
            .join(DetallePedido, DetallePedido.id_producto == Producto.id)
            .group_by(Producto.id, Producto.nombre)
            .order_by(order)
            .limit(5)
            .all()
        )

    productos_top = [
        ProductoTopItem(nombre=r.nombre, total_vendido=int(r.total_vendido), ingresos=Decimal(str(r.ingresos)))
        for r in _top_rows(desc=True)
    ]
    productos_bottom = [
        ProductoTopItem(nombre=r.nombre, total_vendido=int(r.total_vendido), ingresos=Decimal(str(r.ingresos)))
        for r in _top_rows(desc=False)
    ]

    # inventario de productos
    productos_stock = inventario_service.compute_products_stock(db)
    productos_criticos_count = sum(
        1 for p in productos_stock
        if p.tiene_receta and p.stock_calculado is not None and 0 < p.stock_calculado <= 3
    )
    productos_agotados_count = sum(
        1 for p in productos_stock
        if p.tiene_receta and p.stock_calculado is not None and p.stock_calculado == 0
    )

    # mesas
    estados_activos_ids = (
        db.query(Estado.id).filter(Estado.estado.in_(_ESTADOS_ACTIVOS)).subquery()
    )
    mesas_total = db.query(func.count(Mesa.id)).scalar() or 0
    mesas_ocupadas = (
        db.query(func.count(func.distinct(Pedido.id_mesa)))
        .filter(Pedido.id_estado.in_(estados_activos_ids))
        .scalar() or 0
    )

    return DashboardResumen(
        total_ventas=ventas_total,
        total_pedidos_cobrados=pedidos_cobrados,
        ticket_promedio=ticket_promedio,
        ticket_maximo=ticket_maximo,
        ticket_minimo=ticket_minimo,
        ventas_hoy=ventas_hoy,
        ventas_semana=ventas_semana,
        ventas_mes=ventas_mes,
        pagos_por_metodo=pagos_por_metodo,
        ventas_por_dia=ventas_por_dia,
        ventas_por_hora=ventas_por_hora,
        pedidos_por_estado=pedidos_por_estado,
        productos_top=productos_top,
        productos_bottom=productos_bottom,
        productos_criticos_count=productos_criticos_count,
        productos_agotados_count=productos_agotados_count,
        mesas_libres=mesas_total - mesas_ocupadas,
        mesas_ocupadas=mesas_ocupadas,
    )
