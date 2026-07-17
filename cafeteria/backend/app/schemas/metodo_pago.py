from typing import Optional
from app.schemas.base import CafeteriaBase


class MetodoPagoBase(CafeteriaBase):
    metodo: str


class MetodoPagoCreate(MetodoPagoBase):
    pass


class MetodoPagoUpdate(CafeteriaBase):
    metodo: Optional[str] = None


class MetodoPagoResponse(MetodoPagoBase):
    id: int
