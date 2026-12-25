from datetime import timedelta
import json
import secrets
from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from ..auth import get_optional_customer
from ..config import get_settings
from ..database import get_db
from ..models import CustomerUser, Order, OrderItem, Product, utcnow
from ..schemas import (
    CheckoutCancelRequest,
    CheckoutReserveRequest,
    CheckoutReserveResponse,
    CheckoutVerifyRequest,
    OrderOut,
    OrderTrackRequest,
)
from ..security import rate_limit
from ..services.razorpay_service import RazorpayService
from .products import release_expired_reservations

router = APIRouter(prefix="/api", tags=["checkout"])


def _generate_order_number() -> str:
    return f"MD-{secrets.randbelow(900000) + 100000}"


@router.post("/checkout/reserve", response_model=CheckoutReserveResponse)
def reserve_and_create_razorpay_order(
    payload: CheckoutReserveRequest,
    customer: CustomerUser | None = Depends(get_optional_customer),
    db: Session = Depends(get_db),
):
    release_expired_reservations(db)
    settings = get_settings()
    unique_ids = list(dict.fromkeys(payload.product_ids))

    # Row-level lock on MySQL (`FOR UPDATE`) to prevent double-booking of 1-of-1 blankets
    query = db.query(Product).filter(Product.id.in_(unique_ids))
    if settings.is_mysql:
        query = query.with_for_update()

    products = query.all()
    if len(products) != len(unique_ids):
        found_ids = {p.id for p in products}
        missing = [pid for pid in unique_ids if pid not in found_ids]
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Some 1-of-1 pieces could not be found: {', '.join(missing)}",
        )

    unavailable = [p for p in products if p.status != "available"]
    if unavailable:
        names = ", ".join(f"{p.name} ({p.status})" for p in unavailable)
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Sorry, these strictly 1-of-1 pieces are no longer available: {names}",
        )

    order_number = _generate_order_number()
    while db.query(Order).filter(Order.order_number == order_number).first():
        order_number = _generate_order_number()

    subtotal_inr = sum(p.price_inr for p in products)
    total_sarees = sum(p.sarees_recycled for p in products)
    reserved_until = utcnow() + timedelta(minutes=settings.reservation_ttl_minutes)

    rzp_service = RazorpayService()
    amount_paise = subtotal_inr * 100
    rzp_order = rzp_service.create_order(order_number=order_number, amount_paise=amount_paise)

    order = Order(
        order_number=order_number,
        customer_id=customer.id if customer else None,
        customer_name=payload.customer_name.strip(),
        customer_email=payload.customer_email.strip().lower(),
        customer_phone=payload.customer_phone.strip(),
        shipping_address=payload.shipping_address.strip(),
        city=payload.city.strip(),
        state=payload.state.strip(),
        pincode=payload.pincode.strip(),
        subtotal_inr=subtotal_inr,
        total_sarees_rescued=total_sarees,
        status="pending_payment",
        razorpay_order_id=rzp_order["id"],
        reserved_until=reserved_until,
    )
    db.add(order)
    if customer and not customer.default_address:
        customer.phone = customer.phone or payload.customer_phone.strip()
        customer.default_address = payload.shipping_address.strip()
        customer.default_city = payload.city.strip()
        customer.default_state = payload.state.strip()
        customer.default_pincode = payload.pincode.strip()
    db.flush()

    for p in products:
        p.status = "reserved"
        p.reserved_until = reserved_until
        p.reserved_order_number = order_number
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=p.id,
                product_code=p.code,
                product_name=p.name,
                price_inr=p.price_inr,
                sarees_recycled=p.sarees_recycled,
            )
        )

    db.commit()

    return CheckoutReserveResponse(
        order_number=order_number,
        razorpay_order_id=rzp_order["id"],
        razorpay_key_id=rzp_order["key_id"],
        amount_paise=amount_paise,
        currency="INR",
        subtotal_inr=subtotal_inr,
        total_sarees_rescued=total_sarees,
        reserved_until=reserved_until,
        is_mock_razorpay=bool(rzp_order.get("is_mock", False)),
    )


def _finalize_paid_order(
    db: Session,
    order: Order,
    razorpay_payment_id: str,
    razorpay_signature: str | None = None,
) -> Order:
    if order.status in ("paid", "shipped", "delivered"):
        return order

    product_ids = [item.product_id for item in order.items]
    products = db.query(Product).filter(Product.id.in_(product_ids)).all() if product_ids else []
    for p in products:
        if p.status == "sold" and p.reserved_order_number != order.order_number:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"'{p.name}' was already sold to another collector.",
            )

    order.status = "paid"
    order.razorpay_payment_id = razorpay_payment_id
    if razorpay_signature:
        order.razorpay_signature = razorpay_signature

    for p in products:
        p.status = "sold"
        p.reserved_until = None
        p.reserved_order_number = order.order_number

    db.commit()
    db.refresh(order)
    return order


@router.post("/checkout/verify", response_model=OrderOut)
def verify_razorpay_payment(
    payload: CheckoutVerifyRequest,
    db: Session = Depends(get_db),
):
    order = (
        db.query(Order)
        .filter(
            Order.order_number == payload.order_number,
            Order.razorpay_order_id == payload.razorpay_order_id,
        )
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    rzp_service = RazorpayService()
    valid = rzp_service.verify_payment_signature(
        razorpay_order_id=payload.razorpay_order_id,
        razorpay_payment_id=payload.razorpay_payment_id,
        razorpay_signature=payload.razorpay_signature,
    )
    if not valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Razorpay payment signature",
        )

    return _finalize_paid_order(
        db=db,
        order=order,
        razorpay_payment_id=payload.razorpay_payment_id,
        razorpay_signature=payload.razorpay_signature,
    )


@router.post("/checkout/cancel")
def cancel_pending_reservation(
    payload: CheckoutCancelRequest,
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.order_number == payload.order_number).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    if order.status != "pending_payment":
        return {"status": order.status, "released": False}

    order.status = "cancelled"
    product_ids = [item.product_id for item in order.items]
    if product_ids:
        products = db.query(Product).filter(Product.id.in_(product_ids)).all()
        for p in products:
            if p.status == "reserved" and p.reserved_order_number == order.order_number:
                p.status = "available"
                p.reserved_until = None
                p.reserved_order_number = None

    db.commit()
    return {"status": "cancelled", "released": True}


def _digits_only(value: str) -> str:
    return "".join(ch for ch in value if ch.isdigit())


@router.post(
    "/orders/track",
    response_model=OrderOut,
    dependencies=[Depends(rate_limit("order_track", max_requests=15, window_seconds=60))],
)
def track_order(payload: OrderTrackRequest, db: Session = Depends(get_db)):
    order_num = payload.order_number.strip().upper()
    if not order_num.startswith("MD-"):
        order_num = f"MD-{order_num}"

    order = db.query(Order).filter(Order.order_number == order_num).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No order found with that order number.",
        )

    contact = payload.contact.strip().lower()
    email_match = contact == order.customer_email.lower()
    contact_digits = _digits_only(contact)
    order_digits = _digits_only(order.customer_phone)
    phone_match = bool(
        contact_digits
        and len(contact_digits) >= 6
        and order_digits.endswith(contact_digits[-10:])
    )

    if not (email_match or phone_match):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email or phone number does not match this order.",
        )
    return order


@router.post("/webhooks/razorpay")
async def razorpay_webhook(
    request: Request,
    x_razorpay_signature: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    body = await request.body()
    rzp_service = RazorpayService()
    if not x_razorpay_signature or not rzp_service.verify_webhook_signature(
        body, x_razorpay_signature
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid webhook signature",
        )

    event = json.loads(body.decode("utf-8"))
    event_type = event.get("event", "")
    if event_type in ("payment.captured", "order.paid"):
        payment_entity = event.get("payload", {}).get("payment", {}).get("entity", {})
        rzp_order_id = payment_entity.get("order_id")
        rzp_payment_id = payment_entity.get("id")
        if rzp_order_id and rzp_payment_id:
            order = db.query(Order).filter(Order.razorpay_order_id == rzp_order_id).first()
            if order:
                _finalize_paid_order(db, order, razorpay_payment_id=rzp_payment_id)

    return {"received": True}
