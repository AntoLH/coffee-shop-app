from datetime import date, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.dashboard import DashboardFinanciero, DashboardResumen
from app.services import dashboard_service

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


def _hoy() -> date:
    return date.today()


@router.get("/financiero", response_model=DashboardFinanciero)
def get_financiero(
    desde: date = Query(default=None),
    hasta: date = Query(default=None),
    rango: str = Query(default="mes"),
    db: Session = Depends(get_db),
):
    hoy = _hoy()
    if desde is None or hasta is None:
        if rango == "semana":
            desde = hoy - timedelta(days=6)
            hasta = hoy
        elif rango == "hoy":
            desde = hoy
            hasta = hoy
        else:
            desde = hoy.replace(day=1)
            hasta = hoy
    return dashboard_service.get_financiero(db, desde, hasta)


@router.get("/resumen", response_model=DashboardResumen)
def get_resumen(
    desde: date = Query(default=None, description="Fecha inicio (YYYY-MM-DD)"),
    hasta: date = Query(default=None, description="Fecha fin (YYYY-MM-DD)"),
    rango: str = Query(default="hoy", description="hoy | semana | mes"),
    db: Session = Depends(get_db),
):
    hoy = _hoy()
    if desde is None or hasta is None:
        if rango == "semana":
            desde = hoy - timedelta(days=6)
            hasta = hoy
        elif rango == "mes":
            desde = hoy.replace(day=1)
            hasta = hoy
        else:
            desde = hoy
            hasta = hoy
    return dashboard_service.get_resumen(db, desde, hasta)
