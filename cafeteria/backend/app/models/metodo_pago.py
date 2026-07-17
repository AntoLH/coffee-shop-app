from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class MetodoPago(Base):
    __tablename__ = "MetodosPago"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    metodo: Mapped[str] = mapped_column(String(30), nullable=False)

    pagos: Mapped[list["Pago"]] = relationship("Pago", back_populates="metodo_pago")

    def __repr__(self) -> str:
        return f"<MetodoPago id={self.id!r} metodo={self.metodo!r}>"
