from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class UnidadMedida(Base):
    __tablename__ = "UnidadesMedida"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    unidad: Mapped[str] = mapped_column(String(10), nullable=False)

    inventarios: Mapped[list["Inventario"]] = relationship("Inventario", back_populates="unidad_medida")

    def __repr__(self) -> str:
        return f"<UnidadMedida id={self.id!r} unidad={self.unidad!r}>"
