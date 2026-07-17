import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.routers import health, auth, mesas, pedidos, cocina, caja, productos, metodos_pago, dashboard, inventario, gastos, cortes_caja, usuarios, ingredientes, inventario_crud, recetas, reportes

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="API REST para el sistema de gestión de cafetería.",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# archivos estaticos de productos
os.makedirs("uploads/products", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(health.router)
app.include_router(auth.router, prefix="/api/v1")
app.include_router(mesas.router, prefix="/api/v1")
app.include_router(pedidos.router, prefix="/api/v1")
app.include_router(cocina.router, prefix="/api/v1")
app.include_router(caja.router, prefix="/api/v1")
app.include_router(productos.router, prefix="/api/v1")
app.include_router(metodos_pago.router, prefix="/api/v1")
app.include_router(dashboard.router, prefix="/api/v1")
app.include_router(inventario.router, prefix="/api/v1")
app.include_router(gastos.router, prefix="/api/v1")
app.include_router(cortes_caja.router, prefix="/api/v1")
app.include_router(usuarios.router, prefix="/api/v1")
app.include_router(ingredientes.router, prefix="/api/v1")
app.include_router(inventario_crud.router, prefix="/api/v1")
app.include_router(recetas.router, prefix="/api/v1")
app.include_router(reportes.router, prefix="/api/v1")
