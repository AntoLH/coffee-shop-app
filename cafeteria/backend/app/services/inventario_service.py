from datetime import date

from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.inventario import Inventario
from app.models.producto import Producto
from app.models.receta import Receta
from app.models.ingrediente import Ingrediente
from app.schemas.inventario import ProductoStockItem

_CRITICO_THRESHOLD = 3


def compute_products_stock(db: Session) -> list[ProductoStockItem]:
    hoy = date.today()

    # inventario disponible por ingrediente
    inv_rows = (
        db.query(Inventario.id_ingrediente, func.sum(Inventario.cantidad_producto).label("total"))
        .filter(Inventario.fecha_caducidad >= hoy)
        .group_by(Inventario.id_ingrediente)
        .all()
    )
    inv_map: dict[int, float] = {r.id_ingrediente: float(r.total) for r in inv_rows}

    # recetas con nombre de ingrediente
    receta_rows = (
        db.query(
            Receta.id_producto,
            Receta.id_ingrediente,
            Receta.cantidad,
            Ingrediente.nombre.label("nombre_ingrediente"),
        )
        .join(Ingrediente, Ingrediente.id == Receta.id_ingrediente)
        .all()
    )
    recetas_by_product: dict[int, list] = {}
    for r in receta_rows:
        recetas_by_product.setdefault(r.id_producto, []).append(r)

    productos = db.query(Producto).order_by(Producto.nombre).all()
    result: list[ProductoStockItem] = []

    for p in productos:
        receta = recetas_by_product.get(p.id, [])
        if not receta:
            result.append(ProductoStockItem(
                id=p.id,
                nombre=p.nombre,
                precio=p.precio,
                imagen_url=p.imagen_url,
                tiene_receta=False,
                stock_calculado=None,
                ingredientes_criticos=[],
            ))
            continue

        min_units: float = float("inf")
        criticos: list[str] = []
        for r in receta:
            available = inv_map.get(r.id_ingrediente, 0.0)
            required = float(r.cantidad)
            if required <= 0:
                continue
            units = available / required
            if units < min_units:
                min_units = units
            if units <= _CRITICO_THRESHOLD:
                criticos.append(r.nombre_ingrediente)

        stock_calc = None if min_units == float("inf") else max(0, int(min_units))
        result.append(ProductoStockItem(
            id=p.id,
            nombre=p.nombre,
            precio=p.precio,
            imagen_url=p.imagen_url,
            tiene_receta=True,
            stock_calculado=stock_calc,
            ingredientes_criticos=criticos,
        ))

    return result
