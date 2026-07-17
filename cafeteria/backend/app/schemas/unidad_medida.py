from typing import Optional
from app.schemas.base import CafeteriaBase


class UnidadMedidaBase(CafeteriaBase):
    unidad: str


class UnidadMedidaCreate(UnidadMedidaBase):
    pass


class UnidadMedidaUpdate(CafeteriaBase):
    unidad: Optional[str] = None


class UnidadMedidaResponse(UnidadMedidaBase):
    id: int
