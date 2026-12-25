import re
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from ..auth import create_access_token, get_current_admin, verify_password
from ..database import get_db
from ..models import AdminUser, Artisan, NewsletterSubscriber, Order, Product, utcnow
from ..schemas import (
    AdminLoginRequest,
    AdminTokenResponse,
    ArtisanCreate,
    ArtisanOut,
    OrderOut,
    OrderStatusUpdate,
    ProductCreate,
    ProductOut,
    ProductUpdate,
)
from ..security import rate_limit
from ..services.storage_service import save_product_image
from .products import serialize_product

router = APIRouter(prefix="/api/admin", tags=["admin"])

CATEGORY_LABELS = {
    "double": "Double Bed",
    "single": "Single Bed",
    "throw": "Throws & Wraps",
}


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "dubati-piece"


@router.post(
    "/login",
    response_model=AdminTokenResponse,
    dependencies=[Depends(rate_limit("admin_login", max_requests=10, window_seconds=60))],
)
def admin_login(payload: AdminLoginRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    admin = db.query(AdminUser).filter(AdminUser.email == email).first()
    if not admin or not verify_password(payload.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    token = create_access_token(subject=admin.email, role="admin")
    return AdminTokenResponse(
        access_token=token,
        admin_email=admin.email,
        full_name=admin.full_name,
    )


@router.post("/upload")
async def upload_image(
    file: UploadFile = File(...),
    _: AdminUser = Depends(get_current_admin),
):
    url = await save_product_image(file)
    return {"url": url}


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    product_id = _slugify(payload.id or payload.name)
    if db.query(Product).filter(Product.id == product_id).first():
        product_id = f"{product_id}-{_slugify(payload.code)}"

    if db.query(Product).filter(Product.code == payload.code).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Product code {payload.code} already exists.",
        )

    artisan_id = payload.artisan_id
    if artisan_id is None:
        matched_artisan = (
            db.query(Artisan).filter(Artisan.name == payload.artisan_name.strip()).first()
        )
        if matched_artisan:
            artisan_id = matched_artisan.id

    product = Product(
        id=product_id,
        code=payload.code.strip().upper(),
        name=payload.name.strip(),
        category=payload.category,
        category_label=CATEGORY_LABELS[payload.category],
        price_inr=payload.price_inr,
        sarees_recycled=payload.sarees_recycled,
        dimensions=payload.dimensions.strip(),
        weight=payload.weight.strip(),
        artisan_id=artisan_id,
        artisan_name=payload.artisan_name.strip(),
        palette_name=payload.palette_name.strip(),
        story=payload.story.strip(),
        artisan_note=payload.artisan_note.strip(),
        care=payload.care.strip(),
        image_url=payload.image_url,
        theme_json=payload.theme.model_dump(),
        status="available",
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return serialize_product(product)


@router.patch("/products/{product_id}", response_model=ProductOut)
def update_product(
    product_id: str,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    data = payload.model_dump(exclude_unset=True)
    if "category" in data:
        product.category_label = CATEGORY_LABELS[data["category"]]
    if "theme" in data and data["theme"] is not None:
        product.theme_json = data.pop("theme")
    if data.get("status") == "available":
        product.reserved_until = None
        product.reserved_order_number = None

    for key, value in data.items():
        setattr(product, key, value)

    db.commit()
    db.refresh(product)
    return serialize_product(product)


@router.delete("/products/{product_id}")
def delete_product(
    product_id: str,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    if product.status == "sold":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Sold 1-of-1 pieces cannot be deleted because they belong to an order record.",
        )
    db.delete(product)
    db.commit()
    return {"deleted": True}


@router.get("/orders", response_model=list[OrderOut])
def list_orders(
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    return db.query(Order).order_by(Order.created_at.desc()).all()


@router.patch("/orders/{order_number}", response_model=OrderOut)
def update_order_status(
    order_number: str,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    order = db.query(Order).filter(Order.order_number == order_number).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    order.status = payload.status
    if payload.courier_name is not None:
        order.courier_name = payload.courier_name.strip() or None
    if payload.tracking_number is not None:
        order.tracking_number = payload.tracking_number.strip() or None
    if payload.tracking_url is not None:
        order.tracking_url = payload.tracking_url.strip() or None

    if payload.status == "shipped" and order.shipped_at is None:
        order.shipped_at = utcnow()
    if payload.status == "delivered":
        if order.shipped_at is None:
            order.shipped_at = utcnow()
        if order.delivered_at is None:
            order.delivered_at = utcnow()

    if payload.status in ("cancelled", "expired"):
        for item in order.items:
            p = db.query(Product).filter(Product.id == item.product_id).first()
            if p and p.reserved_order_number == order.order_number:
                p.status = "available"
                p.reserved_until = None
                p.reserved_order_number = None

    db.commit()
    db.refresh(order)
    return order


@router.post("/artisans", response_model=ArtisanOut, status_code=status.HTTP_201_CREATED)
def create_artisan(
    payload: ArtisanCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    artisan = Artisan(**payload.model_dump())
    db.add(artisan)
    db.commit()
    db.refresh(artisan)
    return artisan


@router.get("/subscribers")
def list_subscribers(
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    subs = db.query(NewsletterSubscriber).order_by(NewsletterSubscriber.created_at.desc()).all()
    return [{"id": s.id, "email": s.email, "created_at": s.created_at} for s in subs]
