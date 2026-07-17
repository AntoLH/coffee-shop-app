from typing import Optional
from app.schemas.base import CafeteriaBase


class TipoEmpleadoBase(CafeteriaBase):
    tipo: str


class TipoEmpleadoCreate(TipoEmpleadoBase):
    pass


class TipoEmpleadoUpdate(CafeteriaBase):
    tipo: Optional[str] = None


class TipoEmpleadoResponse(TipoEmpleadoBase):
    id: int
