from decimal import Decimal

from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class DetallePedido(Base):
    __tablename__ = "DetallesPedidos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    id_producto: Mapped[int] = mapped_column(
        Integer, ForeignKey("Productos.id"), nullable=False
    )
    id_pedido: Mapped[int] = mapped_column(
        Integer, ForeignKey("Pedidos.id"), nullable=False
    )
    cantidad: Mapped[int] = mapped_column(Integer, nullable=False)
    subtotal: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)

    producto: Mapped["Producto"] = relationship("Producto", back_populates="detalles_pedidos")
    pedido: Mapped["Pedido"] = relationship("Pedido", back_populates="detalles")

    __table_args__ = (
        CheckConstraint("cantidad > 0", name="ck_DetallesPedidos_cantidad_positive"),
        CheckConstraint("subtotal >= 0", name="ck_DetallesPedidos_subtotal_non_negative"),
        Index("ix_DetallesPedidos_id_pedido", "id_pedido"),
        Index("ix_DetallesPedidos_id_producto", "id_producto"),
    )

    def __repr__(self) -> str:
        return (
            f"<DetallePedido id={self.id!r} id_pedido={self.id_pedido!r} "
            f"id_producto={self.id_producto!r} cantidad={self.cantidad!r}>"
        )
