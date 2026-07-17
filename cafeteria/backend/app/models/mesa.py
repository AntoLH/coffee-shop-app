from sqlalchemy import Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Mesa(Base):
    __tablename__ = "Mesas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    num_mesa: Mapped[int] = mapped_column(Integer, nullable=False)

    pedidos: Mapped[list["Pedido"]] = relationship("Pedido", back_populates="mesa")

    def __repr__(self) -> str:
        return f"<Mesa id={self.id!r} num_mesa={self.num_mesa!r}>"
