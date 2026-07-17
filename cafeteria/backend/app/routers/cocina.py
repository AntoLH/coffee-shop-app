from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.pedido import PedidoCompletoResponse, PedidoResponse
from app.services import cocina_service

router = APIRouter(prefix="/cocina", tags=["cocina"])


@router.get("/pedidos", response_model=list[PedidoCompletoResponse])
def get_pedidos_cocina(db: Session = Depends(get_db)):
    return cocina_service.get_pedidos_cocina(db)


@router.put("/pedidos/{pedido_id}/en-preparacion", response_model=PedidoResponse)
def marcar_en_preparacion(pedido_id: int, db: Session = Depends(get_db)):
    return cocina_service.marcar_en_preparacion(db, pedido_id)


@router.put("/pedidos/{pedido_id}/listo", response_model=PedidoResponse)
def marcar_listo(pedido_id: int, db: Session = Depends(get_db)):
    return cocina_service.marcar_listo(db, pedido_id)
