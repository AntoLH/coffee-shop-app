from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import mesa_repository
from app.schemas.mesa import MesaCreate, MesaResponse, MesaUpdate


def get_all(db: Session) -> list[MesaResponse]:
    return mesa_repository.get_all(db)


def get_by_id(db: Session, mesa_id: int) -> MesaResponse:
    mesa = mesa_repository.get_by_id(db, mesa_id)
    if not mesa:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mesa no encontrada")
    return mesa


def get_disponibles(db: Session) -> list[MesaResponse]:
    return mesa_repository.get_disponibles(db)


def create(db: Session, data: MesaCreate) -> MesaResponse:
    return mesa_repository.create(db, data.num_mesa)


def update(db: Session, mesa_id: int, data: MesaUpdate) -> MesaResponse:
    mesa = mesa_repository.get_by_id(db, mesa_id)
    if not mesa:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mesa no encontrada")
    if data.num_mesa is not None:
        return mesa_repository.update(db, mesa, data.num_mesa)
    return mesa


def delete(db: Session, mesa_id: int) -> None:
    mesa = mesa_repository.get_by_id(db, mesa_id)
    if not mesa:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mesa no encontrada")
    mesa_repository.delete(db, mesa)
