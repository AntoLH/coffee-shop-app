from decimal import Decimal

from sqlalchemy import CheckConstraint, Integer, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Tamano(Base):
    __tablename__ = "Tamanos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    tamano: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)

    detalles_tamanos: Mapped[list["DetalleTamano"]] = relationship("DetalleTamano", back_populates="tamano")

    __table_args__ = (
        CheckConstraint("tamano >= 0", name="ck_Tamanos_tamano_non_negative"),
    )

    def __repr__(self) -> str:
        return f"<Tamano id={self.id!r} tamano={self.tamano!r}>"
