from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.ingrediente import IngredienteCreate, IngredienteResponse, IngredienteUpdate
from app.services import ingrediente_service

router = APIRouter(prefix="/ingredientes", tags=["ingredientes"])


@router.get("/", response_model=list[IngredienteResponse])
def get_ingredientes(db: Session = Depends(get_db)):
    return ingrediente_service.get_all(db)


@router.post("/", response_model=IngredienteResponse, status_code=201)
def create_ingrediente(data: IngredienteCreate, db: Session = Depends(get_db)):
    return ingrediente_service.create(db, data)


@router.put("/{ing_id}", response_model=IngredienteResponse)
def update_ingrediente(ing_id: int, data: IngredienteUpdate, db: Session = Depends(get_db)):
    return ingrediente_service.update(db, ing_id, data)


@router.delete("/{ing_id}", status_code=204)
def delete_ingrediente(ing_id: int, db: Session = Depends(get_db)):
    ingrediente_service.delete(db, ing_id)
