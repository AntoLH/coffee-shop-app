from typing import Optional
from app.schemas.base import CafeteriaBase


class IngredienteBase(CafeteriaBase):
    nombre: str


class IngredienteCreate(IngredienteBase):
    pass


class IngredienteUpdate(CafeteriaBase):
    nombre: Optional[str] = None


class IngredienteResponse(IngredienteBase):
    id: int
