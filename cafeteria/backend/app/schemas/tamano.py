from decimal import Decimal
from typing import Optional
from app.schemas.base import CafeteriaBase


class TamanoBase(CafeteriaBase):
    tamano: Decimal


class TamanoCreate(TamanoBase):
    pass


class TamanoUpdate(CafeteriaBase):
    tamano: Optional[Decimal] = None


class TamanoResponse(TamanoBase):
    id: int
