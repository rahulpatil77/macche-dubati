from datetime import timedelta
import hashlib
import hmac
import secrets
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..auth import (
    create_access_token,
    get_current_customer,
    hash_password,
    verify_password,
)
from ..config import get_settings
from ..database import get_db
from ..models import CustomerUser, Order, RegistrationOtp, utcnow
from ..schemas import (
    CustomerLoginRequest,
    CustomerOut,
    CustomerRegisterRequest,
    CustomerTokenResponse,
    CustomerUpdateRequest,
    OrderOut,
    RegisterOtpRequestResponse,
    RegisterVerifyOtpRequest,
)
from ..security import rate_limit
from ..services.email_service import send_registration_otp_email

router = APIRouter(prefix="/api", tags=["customers"])


def _hash_otp(email: str, otp: str) -> str:
    settings = get_settings()
    msg = f"{email.strip().lower()}:{otp.strip()}".encode("utf-8")
    return hmac.new(settings.jwt_secret_key.encode("utf-8"), msg, hashlib.sha256).hexdigest()


@router.post(
    "/auth/register/request-otp",
    response_model=RegisterOtpRequestResponse,
    dependencies=[Depends(rate_limit("customer_register_otp", max_requests=5, window_seconds=60))],
)
def request_registration_otp(payload: CustomerRegisterRequest, db: Session = Depends(get_db)):
    settings = get_settings()
    email = payload.email.strip().lower()
    if db.query(CustomerUser).filter(CustomerUser.email == email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists. Please sign in.",
        )

    otp = f"{secrets.randbelow(900000) + 100000}"
    otp_hash = _hash_otp(email, otp)
    password_hash = hash_password(payload.password)
    expires_at = utcnow() + timedelta(minutes=settings.otp_ttl_minutes)
    full_name = payload.full_name.strip()
    phone = payload.phone.strip() if payload.phone else None

    existing = db.query(RegistrationOtp).filter(RegistrationOtp.email == email).first()
    if existing:
        existing.full_name = full_name
        existing.phone = phone
        existing.password_hash = password_hash
        existing.otp_hash = otp_hash
        existing.attempts = 0
        existing.expires_at = expires_at
    else:
        db.add(
            RegistrationOtp(
                email=email,
                full_name=full_name,
                phone=phone,
                password_hash=password_hash,
                otp_hash=otp_hash,
                attempts=0,
                expires_at=expires_at,
            )
        )
    db.commit()

    emailed = send_registration_otp_email(
        to_email=email,
        full_name=full_name,
        otp=otp,
        ttl_minutes=settings.otp_ttl_minutes,
    )
    is_prod = settings.environment.lower() == "production"

    return RegisterOtpRequestResponse(
        sent=True,
        email=email,
        expires_in_minutes=settings.otp_ttl_minutes,
        delivery_mode="email" if emailed else "dev_preview",
        message=(
            f"A 6-digit verification code was sent to {email}."
            if emailed
            else f"SMTP not configured (dev mode): use verification code {otp}."
        ),
        dev_otp=None if (emailed or is_prod) else otp,
    )


@router.post(
    "/auth/register/verify-otp",
    response_model=CustomerTokenResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit("customer_verify_otp", max_requests=10, window_seconds=60))],
)
def verify_registration_otp(payload: RegisterVerifyOtpRequest, db: Session = Depends(get_db)):
    settings = get_settings()
    email = payload.email.strip().lower()
    otp = payload.otp.strip()

    if db.query(CustomerUser).filter(CustomerUser.email == email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists. Please sign in.",
        )

    pending = db.query(RegistrationOtp).filter(RegistrationOtp.email == email).first()
    if not pending:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No pending verification found. Please request a new OTP.",
        )

    if pending.expires_at < utcnow():
        db.delete(pending)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This OTP has expired. Please request a new code.",
        )

    pending.attempts += 1
    if pending.attempts > settings.otp_max_attempts:
        db.delete(pending)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many incorrect OTP attempts. Please request a new code.",
        )

    expected_hash = _hash_otp(email, otp)
    if not hmac.compare_digest(expected_hash, pending.otp_hash):
        db.commit()
        remaining = max(0, settings.otp_max_attempts - pending.attempts)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid verification code. {remaining} attempts remaining.",
        )

    customer = CustomerUser(
        email=email,
        password_hash=pending.password_hash,
        full_name=pending.full_name,
        phone=pending.phone,
    )
    db.add(customer)
    db.delete(pending)
    db.commit()
    db.refresh(customer)

    # Link any previous guest orders matching this email
    guest_orders = (
        db.query(Order)
        .filter(Order.customer_email == email, Order.customer_id.is_(None))
        .all()
    )
    if guest_orders:
        for order in guest_orders:
            order.customer_id = customer.id
        db.commit()

    token = create_access_token(subject=customer.email, role="customer")
    return CustomerTokenResponse(
        access_token=token,
        customer=CustomerOut.model_validate(customer),
    )


@router.post(
    "/auth/login",
    response_model=CustomerTokenResponse,
    dependencies=[Depends(rate_limit("customer_login", max_requests=12, window_seconds=60))],
)
def login_customer(payload: CustomerLoginRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    customer = db.query(CustomerUser).filter(CustomerUser.email == email).first()
    if not customer or not verify_password(payload.password, customer.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token(subject=customer.email, role="customer")
    return CustomerTokenResponse(
        access_token=token,
        customer=CustomerOut.model_validate(customer),
    )


@router.get("/auth/me", response_model=CustomerOut)
def get_me(customer: CustomerUser = Depends(get_current_customer)):
    return customer


@router.patch("/auth/me", response_model=CustomerOut)
def update_me(
    payload: CustomerUpdateRequest,
    customer: CustomerUser = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    data = payload.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(customer, key, value.strip() if isinstance(value, str) else value)
    db.commit()
    db.refresh(customer)
    return customer


@router.get("/my-orders", response_model=list[OrderOut])
def get_my_orders(
    customer: CustomerUser = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return (
        db.query(Order)
        .filter(
            or_(
                Order.customer_id == customer.id,
                Order.customer_email == customer.email,
            )
        )
        .order_by(Order.created_at.desc())
        .all()
    )
