from sqlalchemy import Boolean, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Usuario(Base):
    __tablename__ = "Usuarios"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    codigo_empleado: Mapped[str] = mapped_column(String(15), nullable=False)
    nombre: Mapped[str] = mapped_column(String(40), nullable=False)
    apellido_paterno: Mapped[str] = mapped_column(String(30), nullable=False)
    apellido_materno: Mapped[str] = mapped_column(String(30), nullable=False)
    contrasena: Mapped[str] = mapped_column(String(64), nullable=False)
    id_tipo_empleado: Mapped[int] = mapped_column(
        Integer, ForeignKey("TiposEmpleados.id"), nullable=False
    )
    activo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True, server_default="1")

    tipo_empleado: Mapped["TipoEmpleado"] = relationship("TipoEmpleado", back_populates="usuarios")
    pedidos: Mapped[list["Pedido"]] = relationship("Pedido", back_populates="usuario")

    __table_args__ = (
        Index("ix_Usuarios_codigo_empleado", "codigo_empleado", unique=True),
    )

    def __repr__(self) -> str:
        return (
            f"<Usuario id={self.id!r} codigo_empleado={self.codigo_empleado!r} "
            f"nombre={self.nombre!r} id_tipo_empleado={self.id_tipo_empleado!r}>"
        )
