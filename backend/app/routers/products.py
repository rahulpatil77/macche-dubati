from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Order, Product, utcnow
from ..schemas import ProductOut, ProductTheme

router = APIRouter(prefix="/api/products", tags=["products"])


def release_expired_reservations(db: Session) -> None:
    now = utcnow()
    expired_products = (
        db.query(Product)
        .filter(
            Product.status == "reserved",
            Product.reserved_until.isnot(None),
            Product.reserved_until < now,
        )
        .all()
    )
    if not expired_products:
        return

    affected_order_numbers: set[str] = set()
    for p in expired_products:
        if p.reserved_order_number:
            affected_order_numbers.add(p.reserved_order_number)
        p.status = "available"
        p.reserved_until = None
        p.reserved_order_number = None

    if affected_order_numbers:
        pending_orders = (
            db.query(Order)
            .filter(
                Order.order_number.in_(affected_order_numbers),
                Order.status == "pending_payment",
            )
            .all()
        )
        for o in pending_orders:
            o.status = "expired"

    db.commit()


def serialize_product(p: Product) -> ProductOut:
    return ProductOut(
        id=p.id,
        code=p.code,
        name=p.name,
        category=p.category,  # type: ignore[arg-type]
        category_label=p.category_label,
        price_inr=p.price_inr,
        sarees_recycled=p.sarees_recycled,
        dimensions=p.dimensions,
        weight=p.weight,
        artisan_id=p.artisan_id,
        artisan_name=p.artisan_name,
        palette_name=p.palette_name,
        story=p.story,
        artisan_note=p.artisan_note,
        care=p.care,
        image_url=p.image_url,
        theme=ProductTheme(**(p.theme_json or {})),
        status=p.status,  # type: ignore[arg-type]
        reserved_until=p.reserved_until,
        created_at=p.created_at,
    )


@router.get("", response_model=list[ProductOut])
def list_products(
    category: str | None = Query(default=None),
    include_sold: bool = Query(default=True),
    db: Session = Depends(get_db),
):
    release_expired_reservations(db)
    query = db.query(Product)
    if category and category != "all":
        query = query.filter(Product.category == category)
    if not include_sold:
        query = query.filter(Product.status == "available")

    products = query.order_by(Product.code.asc()).all()
    return [serialize_product(p) for p in products]


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: str, db: Session = Depends(get_db)):
    release_expired_reservations(db)
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dubati not found")
    return serialize_product(product)
