from datetime import date
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.repositories import gasto_repository
from app.schemas.gasto import GastoCreate, GastoUpdate, GastoResponse


def _not_found() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Gasto no encontrado")


def get_all(db: Session, desde: date | None = None, hasta: date | None = None) -> list[GastoResponse]:
    gastos = gasto_repository.get_all(db, desde, hasta)
    return [GastoResponse.model_validate(g) for g in gastos]


def create(db: Session, data: GastoCreate) -> GastoResponse:
    gasto = gasto_repository.create(
        db, concepto=data.concepto, categoria=data.categoria,
        monto=data.monto, fecha=data.fecha,
        observaciones=data.observaciones, id_usuario=data.id_usuario,
    )
    return GastoResponse.model_validate(gasto)


def update(db: Session, gasto_id: int, data: GastoUpdate) -> GastoResponse:
    gasto = gasto_repository.get_by_id(db, gasto_id)
    if not gasto:
        raise _not_found()
    kwargs = {k: v for k, v in data.model_dump().items() if v is not None}
    gasto = gasto_repository.update(db, gasto, **kwargs)
    return GastoResponse.model_validate(gasto)


def delete(db: Session, gasto_id: int) -> None:
    gasto = gasto_repository.get_by_id(db, gasto_id)
    if not gasto:
        raise _not_found()
    gasto_repository.delete(db, gasto)
