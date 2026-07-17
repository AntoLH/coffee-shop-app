from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories.auth_repository import get_by_credentials
from app.schemas.auth import LoginRequest, LoginResponse


def login(db: Session, request: LoginRequest) -> LoginResponse:
    user = get_by_credentials(db, request.codigo_empleado, request.contrasena)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas",
        )

    return LoginResponse(
        id=user.id,
        codigo_empleado=user.codigo_empleado,
        nombre=user.nombre,
        apellido_paterno=user.apellido_paterno,
        apellido_materno=user.apellido_materno,
        id_tipo_empleado=user.id_tipo_empleado,
        tipo_empleado=user.tipo_empleado.tipo,
    )
