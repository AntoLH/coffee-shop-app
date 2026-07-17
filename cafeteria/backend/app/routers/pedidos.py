from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.pedido import (
    AgregarProductoRequest,
    CambiarEstadoRequest,
    DetallePedidoInfo,
    ObservacionesRequest,
    PedidoActivoResponse,
    PedidoCompletoResponse,
    PedidoNuevoRequest,
    PedidoResponse,
)
from app.services import pedido_service

router = APIRouter(prefix="/pedidos", tags=["pedidos"])


@router.get("/activos", response_model=list[PedidoActivoResponse])
def get_activos(db: Session = Depends(get_db)):
    return pedido_service.get_activos(db)


@router.get("/{pedido_id}", response_model=PedidoCompletoResponse)
def get_completo(pedido_id: int, db: Session = Depends(get_db)):
    return pedido_service.get_completo(db, pedido_id)


@router.post("/", response_model=PedidoResponse, status_code=status.HTTP_201_CREATED)
def crear(data: PedidoNuevoRequest, db: Session = Depends(get_db)):
    return pedido_service.crear(db, data)


@router.post("/{pedido_id}/productos", response_model=DetallePedidoInfo, status_code=status.HTTP_201_CREATED)
def agregar_producto(pedido_id: int, data: AgregarProductoRequest, db: Session = Depends(get_db)):
    return pedido_service.agregar_producto(db, pedido_id, data)


@router.put("/{pedido_id}/estado", response_model=PedidoResponse)
def cambiar_estado(pedido_id: int, data: CambiarEstadoRequest, db: Session = Depends(get_db)):
    return pedido_service.cambiar_estado(db, pedido_id, data)


@router.delete("/{pedido_id}/productos/{detalle_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_producto(pedido_id: int, detalle_id: int, db: Session = Depends(get_db)):
    pedido_service.eliminar_producto(db, pedido_id, detalle_id)


@router.patch("/{pedido_id}/observaciones", response_model=PedidoResponse)
def update_observaciones(pedido_id: int, data: ObservacionesRequest, db: Session = Depends(get_db)):
    return pedido_service.update_observaciones(db, pedido_id, data)


@router.put("/{pedido_id}/enviar-cocina", response_model=PedidoResponse)
def enviar_a_cocina(pedido_id: int, db: Session = Depends(get_db)):
    return pedido_service.enviar_a_cocina(db, pedido_id)
