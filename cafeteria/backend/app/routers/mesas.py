from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.mesa import MesaCreate, MesaResponse, MesaUpdate
from app.services import mesa_service

router = APIRouter(prefix="/mesas", tags=["mesas"])


@router.get("/disponibles", response_model=list[MesaResponse])
def get_disponibles(db: Session = Depends(get_db)):
    return mesa_service.get_disponibles(db)


@router.get("/", response_model=list[MesaResponse])
def get_all(db: Session = Depends(get_db)):
    return mesa_service.get_all(db)


@router.get("/{mesa_id}", response_model=MesaResponse)
def get_by_id(mesa_id: int, db: Session = Depends(get_db)):
    return mesa_service.get_by_id(db, mesa_id)


@router.post("/", response_model=MesaResponse, status_code=status.HTTP_201_CREATED)
def create(data: MesaCreate, db: Session = Depends(get_db)):
    return mesa_service.create(db, data)


@router.put("/{mesa_id}", response_model=MesaResponse)
def update(mesa_id: int, data: MesaUpdate, db: Session = Depends(get_db)):
    return mesa_service.update(db, mesa_id, data)


@router.delete("/{mesa_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete(mesa_id: int, db: Session = Depends(get_db)):
    mesa_service.delete(db, mesa_id)
