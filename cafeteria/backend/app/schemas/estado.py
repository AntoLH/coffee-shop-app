from typing import Optional
from app.schemas.base import CafeteriaBase


class EstadoBase(CafeteriaBase):
    estado: str


class EstadoCreate(EstadoBase):
    pass


class EstadoUpdate(CafeteriaBase):
    estado: Optional[str] = None


class EstadoResponse(EstadoBase):
    id: int
