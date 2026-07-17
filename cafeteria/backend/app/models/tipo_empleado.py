from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class TipoEmpleado(Base):
    __tablename__ = "TiposEmpleados"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    tipo: Mapped[str] = mapped_column(String(14), nullable=False)

    usuarios: Mapped[list["Usuario"]] = relationship("Usuario", back_populates="tipo_empleado")

    def __repr__(self) -> str:
        return f"<TipoEmpleado id={self.id!r} tipo={self.tipo!r}>"
