from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.receta import RecetaCreate, RecetaDetalleResponse, RecetaResponse, RecetaUpdate
from app.services import receta_service

router = APIRouter(prefix="/recetas", tags=["recetas"])


@router.get("/producto/{id_producto}", response_model=list[RecetaDetalleResponse])
def get_receta_producto(id_producto: int, db: Session = Depends(get_db)):
    return receta_service.get_by_producto(db, id_producto)


@router.post("/", response_model=RecetaResponse, status_code=201)
def create_receta(data: RecetaCreate, db: Session = Depends(get_db)):
    return receta_service.create(db, data)


@router.put("/{rec_id}", response_model=RecetaResponse)
def update_receta(rec_id: int, data: RecetaUpdate, db: Session = Depends(get_db)):
    return receta_service.update(db, rec_id, data)


@router.delete("/{rec_id}", status_code=204)
def delete_receta(rec_id: int, db: Session = Depends(get_db)):
    receta_service.delete(db, rec_id)


@router.put("/producto/{id_producto}/reemplazar", response_model=list[RecetaResponse])
def replace_receta(id_producto: int, lineas: list[RecetaCreate], db: Session = Depends(get_db)):
    return receta_service.replace_for_producto(db, id_producto, lineas)
