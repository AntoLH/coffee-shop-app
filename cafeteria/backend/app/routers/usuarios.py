from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.usuario import (
    UsuarioCreate, UsuarioUpdate, UsuarioResponse, CambiarContrasenaRequest,
)
from app.services import usuario_service

router = APIRouter(prefix="/usuarios", tags=["usuarios"])


@router.get("/", response_model=list[UsuarioResponse])
def list_usuarios(db: Session = Depends(get_db)):
    return usuario_service.get_all(db)


@router.post("/", response_model=UsuarioResponse, status_code=status.HTTP_201_CREATED)
def create_usuario(data: UsuarioCreate, db: Session = Depends(get_db)):
    return usuario_service.create(db, data)


@router.put("/{usuario_id}", response_model=UsuarioResponse)
def update_usuario(usuario_id: int, data: UsuarioUpdate, db: Session = Depends(get_db)):
    return usuario_service.update(db, usuario_id, data)


@router.patch("/{usuario_id}/contrasena", response_model=UsuarioResponse)
def cambiar_contrasena(usuario_id: int, data: CambiarContrasenaRequest, db: Session = Depends(get_db)):
    return usuario_service.cambiar_contrasena(db, usuario_id, data)


@router.delete("/{usuario_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_usuario(usuario_id: int, db: Session = Depends(get_db)):
    usuario_service.delete(db, usuario_id)
