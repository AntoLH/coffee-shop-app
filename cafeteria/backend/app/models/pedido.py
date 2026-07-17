from datetime import date, time

from sqlalchemy import Date, ForeignKey, Index, Integer, String, Time
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Pedido(Base):
    __tablename__ = "Pedidos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    id_usuario: Mapped[int] = mapped_column(
        Integer, ForeignKey("Usuarios.id"), nullable=False
    )
    fecha: Mapped[date] = mapped_column(Date, nullable=False)
    hora: Mapped[time] = mapped_column(Time, nullable=False)
    observaciones: Mapped[str | None] = mapped_column(String(500), nullable=True)
    nombre_cliente: Mapped[str] = mapped_column(String(200), nullable=False)
    id_estado: Mapped[int] = mapped_column(
        Integer, ForeignKey("Estados.id"), nullable=False
    )
    id_mesa: Mapped[int] = mapped_column(
        Integer, ForeignKey("Mesas.id"), nullable=False
    )

    usuario: Mapped["Usuario"] = relationship("Usuario", back_populates="pedidos")
    estado: Mapped["Estado"] = relationship("Estado", back_populates="pedidos")
    mesa: Mapped["Mesa"] = relationship("Mesa", back_populates="pedidos")
    detalles: Mapped[list["DetallePedido"]] = relationship("DetallePedido", back_populates="pedido")
    pagos: Mapped[list["Pago"]] = relationship("Pago", back_populates="pedido")

    __table_args__ = (
        Index("ix_Pedidos_id_usuario", "id_usuario"),
        Index("ix_Pedidos_id_estado", "id_estado"),
        Index("ix_Pedidos_id_mesa", "id_mesa"),
        Index("ix_Pedidos_fecha", "fecha"),
    )

    def __repr__(self) -> str:
        return (
            f"<Pedido id={self.id!r} nombre_cliente={self.nombre_cliente!r} "
            f"fecha={self.fecha!r} id_estado={self.id_estado!r}>"
        )
