from datetime import date
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.gasto import GastoCreate, GastoUpdate, GastoResponse
from app.services import gasto_service

router = APIRouter(prefix="/gastos", tags=["gastos"])


@router.get("/", response_model=list[GastoResponse])
def list_gastos(
    desde: date | None = Query(default=None),
    hasta: date | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return gasto_service.get_all(db, desde, hasta)


@router.post("/", response_model=GastoResponse, status_code=status.HTTP_201_CREATED)
def create_gasto(data: GastoCreate, db: Session = Depends(get_db)):
    return gasto_service.create(db, data)


@router.put("/{gasto_id}", response_model=GastoResponse)
def update_gasto(gasto_id: int, data: GastoUpdate, db: Session = Depends(get_db)):
    return gasto_service.update(db, gasto_id, data)


@router.delete("/{gasto_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_gasto(gasto_id: int, db: Session = Depends(get_db)):
    gasto_service.delete(db, gasto_id)
