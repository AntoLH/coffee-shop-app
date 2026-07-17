from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.reporte import ReporteInventario, ReporteProductos, ReporteVentas
from app.services import reporte_service

router = APIRouter(prefix="/reportes", tags=["reportes"])


@router.get("/ventas", response_model=ReporteVentas)
def reporte_ventas(
    desde: date = Query(..., description="Fecha inicio YYYY-MM-DD"),
    hasta: date = Query(..., description="Fecha fin YYYY-MM-DD"),
    db: Session = Depends(get_db),
):
    return reporte_service.get_reporte_ventas(db, desde, hasta)


@router.get("/productos-top", response_model=ReporteProductos)
def reporte_productos(
    desde: date = Query(...),
    hasta: date = Query(...),
    db: Session = Depends(get_db),
):
    return reporte_service.get_reporte_productos(db, desde, hasta)


@router.get("/inventario", response_model=ReporteInventario)
def reporte_inventario(db: Session = Depends(get_db)):
    return reporte_service.get_reporte_inventario(db)
