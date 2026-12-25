from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import get_settings
from .database import Base, SessionLocal, engine, ensure_schema_migrations
from .routers import admin, artisans, checkout, customers, newsletter, products
from .seed import seed_initial_data

UPLOAD_DIR = Path(__file__).resolve().parents[1] / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@asynccontextmanager
async def lifespan(_: FastAPI):
    cfg = get_settings()
    if cfg.environment.lower() == "production":
        if cfg.jwt_secret_key.startswith("dev-secret") or len(cfg.jwt_secret_key) < 32:
            raise RuntimeError("Insecure JWT_SECRET_KEY in production. Set a >=32-char secret.")
        if cfg.admin_password == "ChangeMe123!":
            raise RuntimeError("Insecure default ADMIN_PASSWORD in production. Change ADMIN_PASSWORD.")

    Base.metadata.create_all(bind=engine)
    ensure_schema_migrations()
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


settings = get_settings()
is_prod = settings.environment.lower() == "production"

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    lifespan=lifespan,
    docs_url=None if is_prod else "/docs",
    redoc_url=None if is_prod else "/redoc",
    openapi_url=None if is_prod else "/openapi.json",
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

app.include_router(products.router)
app.include_router(artisans.router)
app.include_router(checkout.router)
app.include_router(customers.router)
app.include_router(newsletter.router)
app.include_router(admin.router)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "brand": "Macche Dubati",
        "database_dialect": "mysql" if settings.is_mysql else "sqlite",
        "razorpay_live_configured": settings.razorpay_configured,
        "smtp_configured": settings.smtp_configured,
    }
