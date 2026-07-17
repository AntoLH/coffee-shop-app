from typing import Optional
from app.schemas.base import CafeteriaBase


class DetalleTamanoBase(CafeteriaBase):
    id_producto: int
    id_tamano: int


class DetalleTamanoCreate(DetalleTamanoBase):
    pass


class DetalleTamanoUpdate(CafeteriaBase):
    id_producto: Optional[int] = None
    id_tamano: Optional[int] = None


class DetalleTamanoResponse(DetalleTamanoBase):
    id: int
