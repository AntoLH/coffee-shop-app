from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Estado(Base):
    __tablename__ = "Estados"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    estado: Mapped[str] = mapped_column(String(15), nullable=False)

    pedidos: Mapped[list["Pedido"]] = relationship("Pedido", back_populates="estado")

    def __repr__(self) -> str:
        return f"<Estado id={self.id!r} estado={self.estado!r}>"
