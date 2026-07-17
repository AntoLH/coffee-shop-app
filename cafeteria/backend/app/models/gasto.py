from datetime import date
from decimal import Decimal

from sqlalchemy import Date, ForeignKey, Index, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Gasto(Base):
    __tablename__ = "Gastos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    concepto: Mapped[str] = mapped_column(String(200), nullable=False)
    categoria: Mapped[str] = mapped_column(String(50), nullable=False)
    monto: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    fecha: Mapped[date] = mapped_column(Date, nullable=False)
    observaciones: Mapped[str | None] = mapped_column(String(500), nullable=True)
    id_usuario: Mapped[int] = mapped_column(Integer, ForeignKey("Usuarios.id"), nullable=False)

    usuario: Mapped["Usuario"] = relationship("Usuario")

    __table_args__ = (
        Index("ix_Gastos_fecha", "fecha"),
        Index("ix_Gastos_id_usuario", "id_usuario"),
    )
