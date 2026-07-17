from decimal import Decimal

from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Receta(Base):
    __tablename__ = "Recetas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    id_producto: Mapped[int] = mapped_column(
        Integer, ForeignKey("Productos.id"), nullable=False
    )
    id_ingrediente: Mapped[int] = mapped_column(
        Integer, ForeignKey("Ingredientes.id"), nullable=False
    )
    cantidad: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)

    producto: Mapped["Producto"] = relationship("Producto", back_populates="recetas")
    ingrediente: Mapped["Ingrediente"] = relationship("Ingrediente", back_populates="recetas")

    __table_args__ = (
        CheckConstraint("cantidad >= 0", name="ck_Recetas_cantidad_non_negative"),
        Index("ix_Recetas_id_producto", "id_producto"),
        Index("ix_Recetas_id_ingrediente", "id_ingrediente"),
    )

    def __repr__(self) -> str:
        return f"<Receta id={self.id!r} id_producto={self.id_producto!r} id_ingrediente={self.id_ingrediente!r}>"
