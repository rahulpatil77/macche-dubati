from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class ProductTheme(BaseModel):
    bg: str = "#B85032"
    patch1: str = "#D49A2A"
    patch2: str = "#6F2C1E"
    patch3: str = "#EFE6D8"
    accent: str = "#1E2F4D"
    stitch: str = "#FAF6F0"
    motif: Literal["diamonds", "florals", "temples", "stripes"] = "diamonds"


class ArtisanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    initials: str
    years_craft: int
    specialty: str
    quote: str
    village_ward: str
    pieces_stitched: int
    avatar_bg: str
    avatar_accent: str
    photo_url: str | None = None


class ArtisanCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    initials: str = Field(..., min_length=1, max_length=8)
    years_craft: int = Field(5, ge=1, le=90)
    specialty: str = Field(..., min_length=2, max_length=180)
    quote: str = Field(..., min_length=5)
    village_ward: str = Field(..., min_length=2, max_length=120)
    pieces_stitched: int = Field(0, ge=0)
    avatar_bg: str = "#B85032"
    avatar_accent: str = "#1E2F4D"
    photo_url: str | None = None


class ProductOut(BaseModel):
    id: str
    code: str
    name: str
    category: Literal["double", "single", "throw"]
    category_label: str
    price_inr: int
    sarees_recycled: int
    dimensions: str
    weight: str
    artisan_id: int | None = None
    artisan_name: str
    palette_name: str
    story: str
    artisan_note: str
    care: str
    image_url: str | None = None
    theme: ProductTheme
    status: Literal["available", "reserved", "sold"]
    reserved_until: datetime | None = None
    created_at: datetime


class ProductCreate(BaseModel):
    id: str | None = None
    code: str = Field(..., min_length=2, max_length=32)
    name: str = Field(..., min_length=2, max_length=180)
    category: Literal["double", "single", "throw"]
    price_inr: int = Field(..., ge=100)
    sarees_recycled: int = Field(4, ge=1, le=20)
    dimensions: str = Field(..., min_length=2, max_length=120)
    weight: str = Field(..., min_length=2, max_length=160)
    artisan_id: int | None = None
    artisan_name: str = Field(..., min_length=2, max_length=120)
    palette_name: str = Field(..., min_length=2, max_length=120)
    story: str = Field(..., min_length=10)
    artisan_note: str = Field(..., min_length=5)
    care: str = Field(..., min_length=5)
    image_url: str | None = None
    theme: ProductTheme = Field(default_factory=ProductTheme)


class ProductUpdate(BaseModel):
    name: str | None = None
    category: Literal["double", "single", "throw"] | None = None
    price_inr: int | None = Field(None, ge=100)
    sarees_recycled: int | None = Field(None, ge=1, le=20)
    dimensions: str | None = None
    weight: str | None = None
    artisan_id: int | None = None
    artisan_name: str | None = None
    palette_name: str | None = None
    story: str | None = None
    artisan_note: str | None = None
    care: str | None = None
    image_url: str | None = None
    theme: ProductTheme | None = None
    status: Literal["available", "reserved", "sold"] | None = None


class CheckoutReserveRequest(BaseModel):
    product_ids: list[str] = Field(..., min_length=1)
    customer_name: str = Field(..., min_length=2, max_length=160)
    customer_email: str = Field(..., min_length=5, max_length=180)
    customer_phone: str = Field(..., min_length=7, max_length=30)
    shipping_address: str = Field(..., min_length=5, max_length=400)
    city: str = Field(..., min_length=2, max_length=120)
    state: str = Field(..., min_length=2, max_length=120)
    pincode: str = Field(..., min_length=4, max_length=16)


class CheckoutReserveResponse(BaseModel):
    order_number: str
    razorpay_order_id: str
    razorpay_key_id: str
    amount_paise: int
    currency: str = "INR"
    subtotal_inr: int
    total_sarees_rescued: int
    reserved_until: datetime
    is_mock_razorpay: bool = False


class CheckoutVerifyRequest(BaseModel):
    order_number: str
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


class CheckoutCancelRequest(BaseModel):
    order_number: str


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    product_id: str
    product_code: str
    product_name: str
    price_inr: int
    sarees_recycled: int


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_number: str
    customer_id: int | None = None
    customer_name: str
    customer_email: str
    customer_phone: str
    shipping_address: str
    city: str
    state: str
    pincode: str
    subtotal_inr: int
    total_sarees_rescued: int
    status: str
    razorpay_order_id: str | None = None
    razorpay_payment_id: str | None = None
    courier_name: str | None = None
    tracking_number: str | None = None
    tracking_url: str | None = None
    shipped_at: datetime | None = None
    delivered_at: datetime | None = None
    created_at: datetime
    items: list[OrderItemOut] = []


class OrderStatusUpdate(BaseModel):
    status: Literal["pending_payment", "paid", "shipped", "delivered", "cancelled", "expired"]
    courier_name: str | None = None
    tracking_number: str | None = None
    tracking_url: str | None = None


class OrderTrackRequest(BaseModel):
    order_number: str = Field(..., min_length=3, max_length=40)
    contact: str = Field(..., min_length=4, max_length=180)


class CustomerRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=160)
    email: str = Field(..., min_length=5, max_length=180)
    password: str = Field(..., min_length=6, max_length=72)
    phone: str | None = Field(default=None, max_length=30)


class RegisterOtpRequestResponse(BaseModel):
    sent: bool = True
    email: str
    expires_in_minutes: int
    delivery_mode: Literal["email", "dev_preview"]
    message: str
    dev_otp: str | None = None


class RegisterVerifyOtpRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=180)
    otp: str = Field(..., min_length=6, max_length=6)


class CustomerLoginRequest(BaseModel):
    email: str
    password: str


class CustomerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    phone: str | None = None
    default_address: str | None = None
    default_city: str | None = None
    default_state: str | None = None
    default_pincode: str | None = None
    created_at: datetime


class CustomerUpdateRequest(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=160)
    phone: str | None = Field(default=None, max_length=30)
    default_address: str | None = Field(default=None, max_length=400)
    default_city: str | None = Field(default=None, max_length=120)
    default_state: str | None = Field(default=None, max_length=120)
    default_pincode: str | None = Field(default=None, max_length=16)


class CustomerTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    customer: CustomerOut


class NewsletterRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=180)


class AdminLoginRequest(BaseModel):
    email: str
    password: str


class AdminTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    admin_email: str
    full_name: str
