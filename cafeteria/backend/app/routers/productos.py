import os
import uuid

from fastapi import APIRouter, Body, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.repositories import producto_repository
from app.schemas.producto import ProductoCreate, ProductoResponse, ProductoUpdate
from app.services import producto_service

router = APIRouter(prefix="/productos", tags=["productos"])

_UPLOAD_DIR = "uploads/products"
_ALLOWED_EXT = {".jpg", ".jpeg", ".png", ".webp"}
_MAX_BYTES = 5 * 1024 * 1024  # 5 MB


# catalogo para mesero

@router.get("/", response_model=list[ProductoResponse])
def get_all(db: Session = Depends(get_db)):
    return producto_service.get_all(db)


# crud de admin

@router.get("/admin", response_model=list[ProductoResponse])
def get_all_admin(db: Session = Depends(get_db)):
    return producto_service.get_all_admin(db)


@router.post("/admin", response_model=ProductoResponse, status_code=201)
def create_producto(data: ProductoCreate, db: Session = Depends(get_db)):
    return producto_service.create(db, data)


@router.put("/admin/{producto_id}", response_model=ProductoResponse)
def update_producto(producto_id: int, data: ProductoUpdate, db: Session = Depends(get_db)):
    result = producto_service.update(db, producto_id, data)
    if not result:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return result


@router.patch("/admin/{producto_id}/activo", response_model=ProductoResponse)
def toggle_activo(
    producto_id: int,
    activo: bool = Body(..., embed=True),
    db: Session = Depends(get_db),
):
    result = producto_service.set_activo(db, producto_id, activo)
    if not result:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return result


# imagen del producto

@router.post("/{producto_id}/imagen", response_model=ProductoResponse)
async def upload_imagen(
    producto_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    producto = producto_repository.get_by_id(db, producto_id)
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")

    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in _ALLOWED_EXT:
        raise HTTPException(status_code=400, detail=f"Tipo no permitido. Use: {', '.join(_ALLOWED_EXT)}")

    content = await file.read()
    if len(content) > _MAX_BYTES:
        raise HTTPException(status_code=400, detail="Archivo muy grande (máximo 5 MB)")

    os.makedirs(_UPLOAD_DIR, exist_ok=True)
    filename = f"{producto_id}_{uuid.uuid4().hex[:10]}{ext}"
    with open(os.path.join(_UPLOAD_DIR, filename), "wb") as f:
        f.write(content)

    return producto_repository.set_imagen(db, producto, f"/uploads/products/{filename}")


@router.delete("/{producto_id}/imagen", response_model=ProductoResponse)
def remove_imagen(producto_id: int, db: Session = Depends(get_db)):
    producto = producto_repository.get_by_id(db, producto_id)
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return producto_repository.remove_imagen(db, producto)
