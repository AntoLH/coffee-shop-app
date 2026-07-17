from decimal import Decimal
from typing import Optional

from sqlalchemy import Boolean, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Producto(Base):
    __tablename__ = "Productos"

    id: Mapped[int] = mapped_column(primary_key=True)
    nombre: Mapped[str] = mapped_column(String(90), nullable=False)
    descripcion: Mapped[Optional[str]] = mapped_column(String(500), nullable=True, default=None)
    precio: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    categoria: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, default=None)
    imagen_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True, default=None)
    activo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    recetas: Mapped[list["Receta"]] = relationship("Receta", back_populates="producto")
    detalles_menu: Mapped[list["DetalleMenu"]] = relationship("DetalleMenu", back_populates="producto")
    detalles_tamanos: Mapped[list["DetalleTamano"]] = relationship("DetalleTamano", back_populates="producto")
    detalles_pedidos: Mapped[list["DetallePedido"]] = relationship("DetallePedido", back_populates="producto")

    def __repr__(self) -> str:
        return f"<Producto id={self.id!r} nombre={self.nombre!r} activo={self.activo!r}>"
