from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.inventario import ProductoStockItem
from app.services import inventario_service

router = APIRouter(prefix="/inventario", tags=["inventario"])


@router.get("/productos", response_model=list[ProductoStockItem])
def get_productos_stock(db: Session = Depends(get_db)):
    return inventario_service.compute_products_stock(db)
