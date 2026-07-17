from sqlalchemy import ForeignKey, Index, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class DetalleTamano(Base):
    __tablename__ = "DetallesTamanos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    id_producto: Mapped[int] = mapped_column(
        Integer, ForeignKey("Productos.id"), nullable=False
    )
    id_tamano: Mapped[int] = mapped_column(
        Integer, ForeignKey("Tamanos.id"), nullable=False
    )

    producto: Mapped["Producto"] = relationship("Producto", back_populates="detalles_tamanos")
    tamano: Mapped["Tamano"] = relationship("Tamano", back_populates="detalles_tamanos")

    __table_args__ = (
        Index("ix_DetallesTamanos_id_producto", "id_producto"),
        Index("ix_DetallesTamanos_id_tamano", "id_tamano"),
    )

    def __repr__(self) -> str:
        return f"<DetalleTamano id={self.id!r} id_producto={self.id_producto!r} id_tamano={self.id_tamano!r}>"
