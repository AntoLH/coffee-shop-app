from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import cocina_repository, pedido_repository
from app.schemas.pedido import PedidoCompletoResponse, PedidoResponse
from app.services.pedido_service import build_pedido_completo


def _resolve_estado(db: Session, nombre: str) -> int:
    estado = cocina_repository.get_estado_by_nombre(db, nombre)
    if not estado:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Estado '{nombre}' no encontrado en catálogo",
        )
    return estado.id


def get_pedidos_cocina(db: Session) -> list[PedidoCompletoResponse]:
    pedidos = cocina_repository.get_pedidos_cocina(db)
    return [build_pedido_completo(p) for p in pedidos]


def marcar_en_preparacion(db: Session, pedido_id: int) -> PedidoResponse:
    pedido = pedido_repository.get_by_id(db, pedido_id)
    if not pedido:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pedido no encontrado")

    id_estado = _resolve_estado(db, "En Preparación")
    pedido = pedido_repository.update_estado(db, pedido, id_estado)
    return PedidoResponse.model_validate(pedido)


def marcar_listo(db: Session, pedido_id: int) -> PedidoResponse:
    pedido = pedido_repository.get_by_id(db, pedido_id)
    if not pedido:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pedido no encontrado")

    id_estado = _resolve_estado(db, "Listo")
    pedido = pedido_repository.update_estado(db, pedido, id_estado)
    return PedidoResponse.model_validate(pedido)
