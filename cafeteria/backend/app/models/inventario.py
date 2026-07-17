from datetime import date
from decimal import Decimal

from sqlalchemy import CheckConstraint, Date, ForeignKey, Index, Integer, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Inventario(Base):
    __tablename__ = "Inventario"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    id_ingrediente: Mapped[int] = mapped_column(
        Integer, ForeignKey("Ingredientes.id"), nullable=False
    )
    cantidad_producto: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    fecha_entrada: Mapped[date] = mapped_column(Date, nullable=False)
    fecha_caducidad: Mapped[date] = mapped_column(Date, nullable=False)
    id_unidad_medida: Mapped[int] = mapped_column(
        Integer, ForeignKey("UnidadesMedida.id"), nullable=False
    )

    ingrediente: Mapped["Ingrediente"] = relationship("Ingrediente", back_populates="inventarios")
    unidad_medida: Mapped["UnidadMedida"] = relationship("UnidadMedida", back_populates="inventarios")

    __table_args__ = (
        CheckConstraint("cantidad_producto >= 0", name="ck_Inventario_cantidad_producto_non_negative"),
        Index("ix_Inventario_id_ingrediente", "id_ingrediente"),
    )

    def __repr__(self) -> str:
        return (
            f"<Inventario id={self.id!r} id_ingrediente={self.id_ingrediente!r} "
            f"cantidad_producto={self.cantidad_producto!r} fecha_entrada={self.fecha_entrada!r}>"
        )
