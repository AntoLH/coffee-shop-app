from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import ingrediente_repository
from app.schemas.ingrediente import IngredienteCreate, IngredienteResponse, IngredienteUpdate


def get_all(db: Session) -> list[IngredienteResponse]:
    return [IngredienteResponse.model_validate(i) for i in ingrediente_repository.get_all(db)]


def create(db: Session, data: IngredienteCreate) -> IngredienteResponse:
    obj = ingrediente_repository.create(db, data)
    return IngredienteResponse.model_validate(obj)


def update(db: Session, ing_id: int, data: IngredienteUpdate) -> IngredienteResponse:
    obj = ingrediente_repository.get_by_id(db, ing_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ingrediente no encontrado")
    obj = ingrediente_repository.update(db, obj, data)
    return IngredienteResponse.model_validate(obj)


def delete(db: Session, ing_id: int) -> None:
    ok = ingrediente_repository.delete(db, ing_id)
    if not ok:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ingrediente no encontrado")
