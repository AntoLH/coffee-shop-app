from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Menu(Base):
    __tablename__ = "Menus"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nombre: Mapped[str] = mapped_column(String(255), nullable=False)

    detalles: Mapped[list["DetalleMenu"]] = relationship("DetalleMenu", back_populates="menu")

    def __repr__(self) -> str:
        return f"<Menu id={self.id!r} nombre={self.nombre!r}>"
