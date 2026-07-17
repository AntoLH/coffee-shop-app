from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import inventario_repository
from app.schemas.inventario import InventarioCreate, InventarioDetalleResponse, InventarioUpdate


def _to_detalle(obj) -> InventarioDetalleResponse:
    return InventarioDetalleResponse(
        id=obj.id,
        id_ingrediente=obj.id_ingrediente,
        cantidad_producto=obj.cantidad_producto,
        fecha_entrada=obj.fecha_entrada,
        fecha_caducidad=obj.fecha_caducidad,
        id_unidad_medida=obj.id_unidad_medida,
        nombre_ingrediente=obj.ingrediente.nombre,
        unidad=obj.unidad_medida.unidad,
    )


def get_all(db: Session) -> list[InventarioDetalleResponse]:
    return [_to_detalle(o) for o in inventario_repository.get_all(db)]


def create(db: Session, data: InventarioCreate) -> InventarioDetalleResponse:
    obj = inventario_repository.create(db, data)
    return _to_detalle(obj)


def update(db: Session, inv_id: int, data: InventarioUpdate) -> InventarioDetalleResponse:
    obj = inventario_repository.get_by_id(db, inv_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Registro no encontrado")
    obj = inventario_repository.update(db, obj, data)
    return _to_detalle(obj)


def delete(db: Session, inv_id: int) -> None:
    ok = inventario_repository.delete(db, inv_id)
    if not ok:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Registro no encontrado")
