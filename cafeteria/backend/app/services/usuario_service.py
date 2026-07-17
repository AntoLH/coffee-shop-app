from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.repositories import usuario_repository
from app.schemas.usuario import (
    UsuarioCreate, UsuarioUpdate, UsuarioResponse, CambiarContrasenaRequest,
)


def _not_found() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado")


def _to_response(u) -> UsuarioResponse:
    return UsuarioResponse(
        id=u.id,
        codigo_empleado=u.codigo_empleado,
        nombre=u.nombre,
        apellido_paterno=u.apellido_paterno,
        apellido_materno=u.apellido_materno,
        id_tipo_empleado=u.id_tipo_empleado,
        activo=u.activo,
        tipo_empleado_nombre=u.tipo_empleado.tipo if u.tipo_empleado else None,
    )


def get_all(db: Session) -> list[UsuarioResponse]:
    return [_to_response(u) for u in usuario_repository.get_all(db)]


def create(db: Session, data: UsuarioCreate) -> UsuarioResponse:
    if usuario_repository.codigo_exists(db, data.codigo_empleado):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"El código '{data.codigo_empleado}' ya está en uso",
        )
    u = usuario_repository.create(
        db, codigo_empleado=data.codigo_empleado, nombre=data.nombre,
        apellido_paterno=data.apellido_paterno, apellido_materno=data.apellido_materno,
        contrasena=data.contrasena, id_tipo_empleado=data.id_tipo_empleado,
        activo=data.activo,
    )
    return _to_response(u)


def update(db: Session, usuario_id: int, data: UsuarioUpdate) -> UsuarioResponse:
    u = usuario_repository.get_by_id(db, usuario_id)
    if not u:
        raise _not_found()
    if data.codigo_empleado and usuario_repository.codigo_exists(db, data.codigo_empleado, exclude_id=usuario_id):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"El código '{data.codigo_empleado}' ya está en uso",
        )
    kwargs = data.model_dump(exclude_unset=True)
    u = usuario_repository.update(db, u, **kwargs)
    return _to_response(u)


def cambiar_contrasena(db: Session, usuario_id: int, data: CambiarContrasenaRequest) -> UsuarioResponse:
    u = usuario_repository.get_by_id(db, usuario_id)
    if not u:
        raise _not_found()
    u = usuario_repository.update(db, u, contrasena=data.contrasena)
    return _to_response(u)


def delete(db: Session, usuario_id: int) -> None:
    u = usuario_repository.get_by_id(db, usuario_id)
    if not u:
        raise _not_found()
    usuario_repository.delete(db, u)
