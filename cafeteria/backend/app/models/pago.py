from datetime import date, time
from decimal import Decimal

from sqlalchemy import CheckConstraint, Date, ForeignKey, Index, Integer, Numeric, Time
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Pago(Base):
    __tablename__ = "Pagos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    fecha: Mapped[date] = mapped_column(Date, nullable=False)
    hora: Mapped[time] = mapped_column(Time, nullable=False)
    id_pedido: Mapped[int] = mapped_column(
        Integer, ForeignKey("Pedidos.id"), nullable=False
    )
    subtotal: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    total: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    id_metodo_pago: Mapped[int] = mapped_column(
        Integer, ForeignKey("MetodosPago.id"), nullable=False
    )

    pedido: Mapped["Pedido"] = relationship("Pedido", back_populates="pagos")
    metodo_pago: Mapped["MetodoPago"] = relationship("MetodoPago", back_populates="pagos")

    __table_args__ = (
        CheckConstraint("subtotal >= 0", name="ck_Pagos_subtotal_non_negative"),
        CheckConstraint("total >= 0", name="ck_Pagos_total_non_negative"),
        Index("ix_Pagos_id_pedido", "id_pedido"),
        Index("ix_Pagos_fecha", "fecha"),
    )

    def __repr__(self) -> str:
        return (
            f"<Pago id={self.id!r} id_pedido={self.id_pedido!r} "
            f"total={self.total!r} fecha={self.fecha!r}>"
        )
