from typing import Optional
from app.schemas.base import CafeteriaBase


class MenuBase(CafeteriaBase):
    nombre: str


class MenuCreate(MenuBase):
    pass


class MenuUpdate(CafeteriaBase):
    nombre: Optional[str] = None


class MenuResponse(MenuBase):
    id: int
