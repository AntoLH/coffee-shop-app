from sqlalchemy.orm import Session, joinedload

from app.models.usuario import Usuario


def get_by_credentials(
    db: Session, codigo_empleado: str, contrasena: str
) -> Usuario | None:
    return (
        db.query(Usuario)
        .options(joinedload(Usuario.tipo_empleado))
        .filter(
            Usuario.codigo_empleado == codigo_empleado,
            Usuario.contrasena == contrasena,
        )
        .first()
    )
