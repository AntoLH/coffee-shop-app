from decimal import Decimal
from app.schemas.base import CafeteriaBase
from app.schemas.pago import PagoResponse


class CobrarRequest(CafeteriaBase):
    id_metodo_pago: int


class CobrarResponse(CafeteriaBase):
    pago: PagoResponse
    id_estado_nuevo: int
