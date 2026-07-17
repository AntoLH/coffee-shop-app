from typing import Optional
from app.schemas.base import CafeteriaBase


class MesaBase(CafeteriaBase):
    num_mesa: int


class MesaCreate(MesaBase):
    pass


class MesaUpdate(CafeteriaBase):
    num_mesa: Optional[int] = None


class MesaResponse(MesaBase):
    id: int
