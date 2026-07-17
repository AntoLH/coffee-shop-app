from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Ingrediente(Base):
    __tablename__ = "Ingredientes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nombre: Mapped[str] = mapped_column(String(100), nullable=False)

    recetas: Mapped[list["Receta"]] = relationship("Receta", back_populates="ingrediente")
    inventarios: Mapped[list["Inventario"]] = relationship("Inventario", back_populates="ingrediente")

    def __repr__(self) -> str:
        return f"<Ingrediente id={self.id!r} nombre={self.nombre!r}>"
