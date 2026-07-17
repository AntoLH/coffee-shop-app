from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.caja import CobrarRequest, CobrarResponse
from app.schemas.pedido import PedidoCompletoResponse
from app.services import caja_service

router = APIRouter(prefix="/caja", tags=["caja"])


@router.get("/pedidos/listos", response_model=list[PedidoCompletoResponse])
def get_pedidos_listos(db: Session = Depends(get_db)):
    return caja_service.get_pedidos_listos(db)


@router.get("/pedidos/{pedido_id}", response_model=PedidoCompletoResponse)
def get_pedido(pedido_id: int, db: Session = Depends(get_db)):
    return caja_service.get_pedido(db, pedido_id)


@router.post("/pedidos/{pedido_id}/cobrar", response_model=CobrarResponse, status_code=status.HTTP_201_CREATED)
def cobrar(pedido_id: int, data: CobrarRequest, db: Session = Depends(get_db)):
    return caja_service.cobrar(db, pedido_id, data)
