from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.inventario import Inventario
from app.models.unidad_medida import UnidadMedida
from app.repositories import receta_repository
from app.schemas.receta import RecetaCreate, RecetaDetalleResponse, RecetaResponse, RecetaUpdate


def _get_unidad(db: Session, id_ingrediente: int) -> str | None:
    row = (
        db.query(UnidadMedida.unidad)
        .join(Inventario, Inventario.id_unidad_medida == UnidadMedida.id)
        .filter(Inventario.id_ingrediente == id_ingrediente)
        .first()
    )
    return row[0] if row else None


def _to_detalle(db: Session, obj) -> RecetaDetalleResponse:
    unidad = _get_unidad(db, obj.id_ingrediente)
    return RecetaDetalleResponse(
        id=obj.id,
        id_producto=obj.id_producto,
        id_ingrediente=obj.id_ingrediente,
        cantidad=obj.cantidad,
        nombre_ingrediente=obj.ingrediente.nombre,
        unidad=unidad,
    )


def get_by_producto(db: Session, id_producto: int) -> list[RecetaDetalleResponse]:
    rows = receta_repository.get_by_producto(db, id_producto)
    return [_to_detalle(db, r) for r in rows]


def create(db: Session, data: RecetaCreate) -> RecetaResponse:
    obj = receta_repository.create(db, data)
    return RecetaResponse.model_validate(obj)


def update(db: Session, rec_id: int, data: RecetaUpdate) -> RecetaResponse:
    obj = receta_repository.get_by_id(db, rec_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Receta no encontrada")
    obj = receta_repository.update(db, obj, data)
    return RecetaResponse.model_validate(obj)


def delete(db: Session, rec_id: int) -> None:
    ok = receta_repository.delete(db, rec_id)
    if not ok:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Receta no encontrada")


def replace_for_producto(db: Session, id_producto: int, lineas: list[RecetaCreate]) -> list[RecetaResponse]:
    receta_repository.delete_by_producto(db, id_producto)
    result = []
    for linea in lineas:
        obj = receta_repository.create(db, linea)
        result.append(RecetaResponse.model_validate(obj))
    return result
