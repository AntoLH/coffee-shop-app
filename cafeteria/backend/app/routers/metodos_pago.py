from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.metodo_pago import MetodoPago
from app.schemas.metodo_pago import MetodoPagoResponse

router = APIRouter(prefix="/metodos-pago", tags=["metodos-pago"])


@router.get("/", response_model=list[MetodoPagoResponse])
def get_all(db: Session = Depends(get_db)):
    return db.query(MetodoPago).order_by(MetodoPago.id).all()
