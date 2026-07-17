from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import Date, DateTime, ForeignKey, Index, Integer, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class CorteCaja(Base):
    __tablename__ = "CortesCaja"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    fecha_inicio: Mapped[date] = mapped_column(Date, nullable=False)
    fecha_fin: Mapped[date] = mapped_column(Date, nullable=False)
    ventas_total: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    gastos_total: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    ganancia: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    pedidos_atendidos: Mapped[int] = mapped_column(Integer, nullable=False)
    efectivo: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    tarjeta: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    transferencia: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    id_usuario: Mapped[int] = mapped_column(Integer, ForeignKey("Usuarios.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.now)

    usuario: Mapped["Usuario"] = relationship("Usuario")

    __table_args__ = (
        Index("ix_CortesCaja_fecha_inicio", "fecha_inicio"),
        Index("ix_CortesCaja_id_usuario", "id_usuario"),
    )
