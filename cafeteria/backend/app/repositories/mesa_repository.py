from sqlalchemy.orm import Session

from app.models.mesa import Mesa


def get_all(db: Session) -> list[Mesa]:
    return db.query(Mesa).order_by(Mesa.num_mesa).all()


def get_by_id(db: Session, mesa_id: int) -> Mesa | None:
    return db.query(Mesa).filter(Mesa.id == mesa_id).first()


def get_disponibles(db: Session) -> list[Mesa]:
    return db.query(Mesa).order_by(Mesa.num_mesa).all()


def create(db: Session, num_mesa: int) -> Mesa:
    mesa = Mesa(num_mesa=num_mesa)
    db.add(mesa)
    db.commit()
    db.refresh(mesa)
    return mesa


def update(db: Session, mesa: Mesa, num_mesa: int) -> Mesa:
    mesa.num_mesa = num_mesa
    db.commit()
    db.refresh(mesa)
    return mesa


def delete(db: Session, mesa: Mesa) -> None:
    db.delete(mesa)
    db.commit()
