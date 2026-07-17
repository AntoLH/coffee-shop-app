from sqlalchemy.orm import Session, joinedload
from app.models.usuario import Usuario


def get_all(db: Session) -> list[Usuario]:
    return (
        db.query(Usuario)
        .options(joinedload(Usuario.tipo_empleado))
        .order_by(Usuario.nombre)
        .all()
    )


def get_by_id(db: Session, usuario_id: int) -> Usuario | None:
    return (
        db.query(Usuario)
        .options(joinedload(Usuario.tipo_empleado))
        .filter(Usuario.id == usuario_id)
        .first()
    )


def codigo_exists(db: Session, codigo: str, exclude_id: int | None = None) -> bool:
    q = db.query(Usuario).filter(Usuario.codigo_empleado == codigo)
    if exclude_id:
        q = q.filter(Usuario.id != exclude_id)
    return q.first() is not None


def create(db: Session, codigo_empleado: str, nombre: str, apellido_paterno: str,
           apellido_materno: str, contrasena: str, id_tipo_empleado: int,
           activo: bool = True) -> Usuario:
    u = Usuario(
        codigo_empleado=codigo_empleado, nombre=nombre,
        apellido_paterno=apellido_paterno, apellido_materno=apellido_materno,
        contrasena=contrasena, id_tipo_empleado=id_tipo_empleado, activo=activo,
    )
    db.add(u)
    db.commit()
    db.refresh(u)
    return db.query(Usuario).options(joinedload(Usuario.tipo_empleado)).filter(Usuario.id == u.id).first()


def update(db: Session, usuario: Usuario, **kwargs) -> Usuario:
    for key, value in kwargs.items():
        setattr(usuario, key, value)
    db.commit()
    db.refresh(usuario)
    return db.query(Usuario).options(joinedload(Usuario.tipo_empleado)).filter(Usuario.id == usuario.id).first()


def delete(db: Session, usuario: Usuario) -> None:
    db.delete(usuario)
    db.commit()
