from typing import Optional
from app.schemas.base import CafeteriaBase


class DetalleMenuBase(CafeteriaBase):
    id_menu: int
    id_producto: int


class DetalleMenuCreate(DetalleMenuBase):
    pass


class DetalleMenuUpdate(CafeteriaBase):
    id_menu: Optional[int] = None
    id_producto: Optional[int] = None


class DetalleMenuResponse(DetalleMenuBase):
    id: int
