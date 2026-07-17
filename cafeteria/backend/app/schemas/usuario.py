from typing import Optional
from app.schemas.base import CafeteriaBase


class UsuarioBase(CafeteriaBase):
    codigo_empleado: str
    nombre: str
    apellido_paterno: str
    apellido_materno: str
    id_tipo_empleado: int
    activo: bool = True


class UsuarioCreate(UsuarioBase):
    contrasena: str


class UsuarioUpdate(CafeteriaBase):
    codigo_empleado: Optional[str] = None
    nombre: Optional[str] = None
    apellido_paterno: Optional[str] = None
    apellido_materno: Optional[str] = None
    contrasena: Optional[str] = None
    id_tipo_empleado: Optional[int] = None
    activo: Optional[bool] = None


class UsuarioResponse(UsuarioBase):
    id: int
    tipo_empleado_nombre: Optional[str] = None
    # contrasena excluida intencionalmente


class CambiarContrasenaRequest(CafeteriaBase):
    contrasena: str
