"""
Seed inicial del sistema de cafetería.
Ejecutar desde backend/: python seed.py
Idempotente — puede ejecutarse múltiples veces sin duplicar datos.
"""
import sys
from datetime import date
from decimal import Decimal
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

import app.models  # noqa: F401 — registra todos los modelos en Base.metadata

from app.database.connection import SessionLocal
from app.models.estado import Estado
from app.models.ingrediente import Ingrediente
from app.models.inventario import Inventario
from app.models.metodo_pago import MetodoPago
from app.models.mesa import Mesa
from app.models.producto import Producto
from app.models.receta import Receta
from app.models.tipo_empleado import TipoEmpleado
from app.models.unidad_medida import UnidadMedida
from app.models.usuario import Usuario


def seed():
    db = SessionLocal()
    try:
        _seed_estados(db)
        _seed_tipos_empleado(db)
        _seed_metodos_pago(db)
        _seed_mesas(db)
        _seed_productos(db)
        _seed_usuarios(db)
        _seed_unidades_medida(db)
        _seed_ingredientes(db)
        _seed_inventario(db)
        _seed_recetas(db)
        db.commit()
        _reset_sequences(db)
        print("\nSeed completado exitosamente.")
    except Exception as exc:
        db.rollback()
        print(f"\nError durante el seed: {exc}")
        sys.exit(1)
    finally:
        db.close()


def _seed_estados(db):
    rows = [
        Estado(id=1, estado="Pendiente"),
        Estado(id=2, estado="En Preparación"),
        Estado(id=3, estado="Listo"),
        Estado(id=4, estado="Pagado"),
        Estado(id=5, estado="Cerrado"),
        Estado(id=6, estado="Cancelado"),
    ]
    for r in rows:
        db.merge(r)
    print("  Estados .............. OK")


def _seed_tipos_empleado(db):
    rows = [
        TipoEmpleado(id=1, tipo="Administrador"),
        TipoEmpleado(id=2, tipo="Mesero"),
        TipoEmpleado(id=3, tipo="Cocinero"),
        TipoEmpleado(id=4, tipo="Cajero"),
    ]
    for r in rows:
        db.merge(r)
    print("  TiposEmpleados ....... OK")


def _seed_metodos_pago(db):
    rows = [
        MetodoPago(id=1, metodo="Efectivo"),
        MetodoPago(id=2, metodo="Tarjeta"),
        MetodoPago(id=3, metodo="Transferencia"),
    ]
    for r in rows:
        db.merge(r)
    print("  MetodosPago .......... OK")


def _seed_mesas(db):
    rows = [Mesa(id=i, num_mesa=i) for i in range(1, 11)]
    for r in rows:
        db.merge(r)
    print("  Mesas ................ OK  (10 mesas)")


def _seed_productos(db):
    rows = [
        Producto(id=1,  nombre="Café Americano",      precio=Decimal("25.00"), categoria="Bebidas"),
        Producto(id=2,  nombre="Café Cappuccino",     precio=Decimal("35.00"), categoria="Bebidas"),
        Producto(id=3,  nombre="Café Latte",          precio=Decimal("38.00"), categoria="Bebidas"),
        Producto(id=4,  nombre="Té Verde",            precio=Decimal("22.00"), categoria="Bebidas"),
        Producto(id=5,  nombre="Jugo de Naranja",     precio=Decimal("30.00"), categoria="Bebidas"),
        Producto(id=6,  nombre="Agua Natural",        precio=Decimal("15.00"), categoria="Bebidas"),
        Producto(id=7,  nombre="Sandwich de Jamón",   precio=Decimal("55.00"), categoria="Comida"),
        Producto(id=8,  nombre="Croissant",           precio=Decimal("28.00"), categoria="Panadería"),
        Producto(id=9,  nombre="Muffin de Arándano",  precio=Decimal("32.00"), categoria="Panadería"),
        Producto(id=10, nombre="Ensalada César",      precio=Decimal("75.00"), categoria="Comida"),
        Producto(id=11, nombre="Panini Caprese",      precio=Decimal("65.00"), categoria="Comida"),
        Producto(id=12, nombre="Brownie",             precio=Decimal("35.00"), categoria="Panadería"),
    ]
    for r in rows:
        db.merge(r)
    print("  Productos ............ OK  (12 productos)")


def _seed_usuarios(db):
    rows = [
        Usuario(
            id=1, codigo_empleado="ADM001",
            nombre="Admin", apellido_paterno="Sistema", apellido_materno="Café",
            contrasena="admin123", id_tipo_empleado=1,
        ),
        Usuario(
            id=2, codigo_empleado="MES001",
            nombre="Carlos", apellido_paterno="López", apellido_materno="García",
            contrasena="mesero123", id_tipo_empleado=2,
        ),
        Usuario(
            id=3, codigo_empleado="COC001",
            nombre="María", apellido_paterno="Martínez", apellido_materno="Pérez",
            contrasena="cocina123", id_tipo_empleado=3,
        ),
        Usuario(
            id=4, codigo_empleado="CAJ001",
            nombre="Luis", apellido_paterno="Hernández", apellido_materno="Ruiz",
            contrasena="caja123", id_tipo_empleado=4,
        ),
    ]
    for r in rows:
        db.merge(r)
    print("  Usuarios ............. OK  (4 usuarios)")


def _seed_unidades_medida(db):
    rows = [
        UnidadMedida(id=1, unidad="g"),
        UnidadMedida(id=2, unidad="kg"),
        UnidadMedida(id=3, unidad="ml"),
        UnidadMedida(id=4, unidad="L"),
        UnidadMedida(id=5, unidad="pza"),
        UnidadMedida(id=6, unidad="taza"),
        UnidadMedida(id=7, unidad="sobre"),
    ]
    for r in rows:
        db.merge(r)
    print("  UnidadesMedida ....... OK  (7 unidades)")


def _seed_ingredientes(db):
    rows = [
        Ingrediente(id=1,  nombre="Café molido"),
        Ingrediente(id=2,  nombre="Leche entera"),
        Ingrediente(id=3,  nombre="Azúcar"),
        Ingrediente(id=4,  nombre="Crema para café"),
        Ingrediente(id=5,  nombre="Bolsa de té verde"),
        Ingrediente(id=6,  nombre="Naranja"),
        Ingrediente(id=7,  nombre="Agua"),
        Ingrediente(id=8,  nombre="Pan de sandwich"),
        Ingrediente(id=9,  nombre="Jamón"),
        Ingrediente(id=10, nombre="Queso manchego"),
        Ingrediente(id=11, nombre="Mantequilla"),
        Ingrediente(id=12, nombre="Masa de croissant"),
        Ingrediente(id=13, nombre="Harina"),
        Ingrediente(id=14, nombre="Arándanos"),
        Ingrediente(id=15, nombre="Huevo"),
        Ingrediente(id=16, nombre="Lechuga romana"),
        Ingrediente(id=17, nombre="Pollo a la plancha"),
        Ingrediente(id=18, nombre="Aderezo César"),
        Ingrediente(id=19, nombre="Crutones"),
        Ingrediente(id=20, nombre="Pan ciabatta"),
        Ingrediente(id=21, nombre="Jitomate"),
        Ingrediente(id=22, nombre="Chocolate amargo"),
    ]
    for r in rows:
        db.merge(r)
    print("  Ingredientes ......... OK  (22 ingredientes)")


def _seed_inventario(db):
    caducidad = date(2026, 12, 31)
    entrada = date(2026, 1, 15)
    rows = [
        Inventario(id=1,  id_ingrediente=1,  cantidad_producto=Decimal("2000"), fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=1),
        Inventario(id=2,  id_ingrediente=2,  cantidad_producto=Decimal("10"),   fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=4),
        Inventario(id=3,  id_ingrediente=3,  cantidad_producto=Decimal("5000"), fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=1),
        Inventario(id=4,  id_ingrediente=4,  cantidad_producto=Decimal("2000"), fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=3),
        Inventario(id=5,  id_ingrediente=5,  cantidad_producto=Decimal("100"),  fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=7),
        Inventario(id=6,  id_ingrediente=6,  cantidad_producto=Decimal("50"),   fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=5),
        Inventario(id=7,  id_ingrediente=7,  cantidad_producto=Decimal("50"),   fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=4),
        Inventario(id=8,  id_ingrediente=8,  cantidad_producto=Decimal("100"),  fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=5),
        Inventario(id=9,  id_ingrediente=9,  cantidad_producto=Decimal("2000"), fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=1),
        Inventario(id=10, id_ingrediente=10, cantidad_producto=Decimal("2000"), fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=1),
        Inventario(id=11, id_ingrediente=11, cantidad_producto=Decimal("1000"), fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=1),
        Inventario(id=12, id_ingrediente=12, cantidad_producto=Decimal("50"),   fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=5),
        Inventario(id=13, id_ingrediente=13, cantidad_producto=Decimal("5000"), fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=1),
        Inventario(id=14, id_ingrediente=14, cantidad_producto=Decimal("500"),  fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=1),
        Inventario(id=15, id_ingrediente=15, cantidad_producto=Decimal("100"),  fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=5),
        Inventario(id=16, id_ingrediente=16, cantidad_producto=Decimal("20"),   fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=5),
        Inventario(id=17, id_ingrediente=17, cantidad_producto=Decimal("3000"), fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=1),
        Inventario(id=18, id_ingrediente=18, cantidad_producto=Decimal("2000"), fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=3),
        Inventario(id=19, id_ingrediente=19, cantidad_producto=Decimal("500"),  fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=1),
        Inventario(id=20, id_ingrediente=20, cantidad_producto=Decimal("50"),   fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=5),
        Inventario(id=21, id_ingrediente=21, cantidad_producto=Decimal("50"),   fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=5),
        Inventario(id=22, id_ingrediente=22, cantidad_producto=Decimal("2000"), fecha_entrada=entrada, fecha_caducidad=caducidad, id_unidad_medida=1),
    ]
    for r in rows:
        db.merge(r)
    print("  Inventario ........... OK  (22 entradas)")


def _seed_recetas(db):
    rows = [
        # Café Americano
        Receta(id=1,  id_producto=1,  id_ingrediente=1,  cantidad=Decimal("10")),
        Receta(id=2,  id_producto=1,  id_ingrediente=7,  cantidad=Decimal("0.2")),
        # Cappuccino
        Receta(id=3,  id_producto=2,  id_ingrediente=1,  cantidad=Decimal("15")),
        Receta(id=4,  id_producto=2,  id_ingrediente=2,  cantidad=Decimal("0.1")),
        Receta(id=5,  id_producto=2,  id_ingrediente=4,  cantidad=Decimal("30")),
        # Café Latte
        Receta(id=6,  id_producto=3,  id_ingrediente=1,  cantidad=Decimal("12")),
        Receta(id=7,  id_producto=3,  id_ingrediente=2,  cantidad=Decimal("0.2")),
        # Té Verde
        Receta(id=8,  id_producto=4,  id_ingrediente=5,  cantidad=Decimal("1")),
        Receta(id=9,  id_producto=4,  id_ingrediente=7,  cantidad=Decimal("0.25")),
        # Jugo de Naranja
        Receta(id=10, id_producto=5,  id_ingrediente=6,  cantidad=Decimal("3")),
        # Agua Natural
        Receta(id=11, id_producto=6,  id_ingrediente=7,  cantidad=Decimal("0.5")),
        # Sandwich de Jamón
        Receta(id=12, id_producto=7,  id_ingrediente=8,  cantidad=Decimal("2")),
        Receta(id=13, id_producto=7,  id_ingrediente=9,  cantidad=Decimal("80")),
        Receta(id=14, id_producto=7,  id_ingrediente=10, cantidad=Decimal("50")),
        Receta(id=15, id_producto=7,  id_ingrediente=11, cantidad=Decimal("10")),
        # Croissant
        Receta(id=16, id_producto=8,  id_ingrediente=12, cantidad=Decimal("1")),
        Receta(id=17, id_producto=8,  id_ingrediente=11, cantidad=Decimal("20")),
        # Muffin de Arándano
        Receta(id=18, id_producto=9,  id_ingrediente=13, cantidad=Decimal("80")),
        Receta(id=19, id_producto=9,  id_ingrediente=14, cantidad=Decimal("40")),
        Receta(id=20, id_producto=9,  id_ingrediente=15, cantidad=Decimal("1")),
        Receta(id=21, id_producto=9,  id_ingrediente=11, cantidad=Decimal("15")),
        # Ensalada César
        Receta(id=22, id_producto=10, id_ingrediente=16, cantidad=Decimal("1")),
        Receta(id=23, id_producto=10, id_ingrediente=17, cantidad=Decimal("150")),
        Receta(id=24, id_producto=10, id_ingrediente=18, cantidad=Decimal("40")),
        Receta(id=25, id_producto=10, id_ingrediente=19, cantidad=Decimal("30")),
        # Panini Caprese
        Receta(id=26, id_producto=11, id_ingrediente=20, cantidad=Decimal("1")),
        Receta(id=27, id_producto=11, id_ingrediente=21, cantidad=Decimal("2")),
        Receta(id=28, id_producto=11, id_ingrediente=10, cantidad=Decimal("60")),
        Receta(id=29, id_producto=11, id_ingrediente=11, cantidad=Decimal("10")),
        # Brownie
        Receta(id=30, id_producto=12, id_ingrediente=13, cantidad=Decimal("60")),
        Receta(id=31, id_producto=12, id_ingrediente=22, cantidad=Decimal("80")),
        Receta(id=32, id_producto=12, id_ingrediente=15, cantidad=Decimal("2")),
        Receta(id=33, id_producto=12, id_ingrediente=11, cantidad=Decimal("50")),
        Receta(id=34, id_producto=12, id_ingrediente=3,  cantidad=Decimal("100")),
    ]
    for r in rows:
        db.merge(r)
    print("  Recetas .............. OK  (34 líneas para 12 productos)")


def _reset_sequences(db):
    from sqlalchemy import text
    tables = [
        "Estados", "TiposEmpleados", "MetodosPago", "Mesas", "Productos", "Usuarios",
        "UnidadesMedida", "Ingredientes", "Inventario", "Recetas",
    ]
    sql_tpl = "SELECT setval(pg_get_serial_sequence(:t, 'id'), COALESCE(MAX(id), 1)) FROM \"{}\""
    for table in tables:
        db.execute(text(sql_tpl.format(table)), {"t": '"' + table + '"'})
    db.commit()
    print("  Secuencias ........... OK")


if __name__ == "__main__":
    seed()
