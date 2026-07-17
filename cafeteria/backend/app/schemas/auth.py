from pydantic import BaseModel, ConfigDict


class LoginRequest(BaseModel):
    codigo_empleado: str
    contrasena: str


class LoginResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    codigo_empleado: str
    nombre: str
    apellido_paterno: str
    apellido_materno: str
    id_tipo_empleado: int
    tipo_empleado: str  # "Administrador" | "Cocinero" | "Cajero" | "Mesero"
