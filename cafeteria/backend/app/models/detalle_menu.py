from sqlalchemy import ForeignKey, Index, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class DetalleMenu(Base):
    __tablename__ = "DetallesMenu"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    id_menu: Mapped[int] = mapped_column(
        Integer, ForeignKey("Menus.id"), nullable=False
    )
    id_producto: Mapped[int] = mapped_column(
        Integer, ForeignKey("Productos.id"), nullable=False
    )

    menu: Mapped["Menu"] = relationship("Menu", back_populates="detalles")
    producto: Mapped["Producto"] = relationship("Producto", back_populates="detalles_menu")

    __table_args__ = (
        Index("ix_DetallesMenu_id_menu", "id_menu"),
        Index("ix_DetallesMenu_id_producto", "id_producto"),
    )

    def __repr__(self) -> str:
        return f"<DetalleMenu id={self.id!r} id_menu={self.id_menu!r} id_producto={self.id_producto!r}>"
