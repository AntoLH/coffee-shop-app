from datetime import date
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.corte_caja import CorteCajaCreate, CorteCajaPreview, CorteCajaResponse
from app.services import corte_caja_service

router = APIRouter(prefix="/cortes-caja", tags=["cortes-caja"])


@router.get("/preview", response_model=CorteCajaPreview)
def preview(
    desde: date = Query(..., description="Fecha inicio YYYY-MM-DD"),
    hasta: date = Query(..., description="Fecha fin YYYY-MM-DD"),
    db: Session = Depends(get_db),
):
    return corte_caja_service.preview(db, desde, hasta)


@router.get("/", response_model=list[CorteCajaResponse])
def list_cortes(db: Session = Depends(get_db)):
    return corte_caja_service.get_all(db)


@router.post("/", response_model=CorteCajaResponse, status_code=status.HTTP_201_CREATED)
def create_corte(data: CorteCajaCreate, db: Session = Depends(get_db)):
    return corte_caja_service.create(db, data)
