from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.inventario import InventarioCreate, InventarioDetalleResponse, InventarioUpdate
from app.services import inventario_crud_service

router = APIRouter(prefix="/inventario", tags=["inventario"])


@router.get("/", response_model=list[InventarioDetalleResponse])
def get_inventario(db: Session = Depends(get_db)):
    return inventario_crud_service.get_all(db)


@router.post("/", response_model=InventarioDetalleResponse, status_code=201)
def create_entrada(data: InventarioCreate, db: Session = Depends(get_db)):
    return inventario_crud_service.create(db, data)


@router.put("/{inv_id}", response_model=InventarioDetalleResponse)
def update_entrada(inv_id: int, data: InventarioUpdate, db: Session = Depends(get_db)):
    return inventario_crud_service.update(db, inv_id, data)


@router.delete("/{inv_id}", status_code=204)
def delete_entrada(inv_id: int, db: Session = Depends(get_db)):
    inventario_crud_service.delete(db, inv_id)
