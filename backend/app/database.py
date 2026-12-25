from collections.abc import Generator
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import Session, declarative_base, sessionmaker

from .config import get_settings

settings = get_settings()

connect_args: dict = {}
engine_kwargs: dict = {"pool_pre_ping": True}

if settings.database_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
elif settings.is_mysql:
    engine_kwargs["pool_recycle"] = 1800
    if settings.db_ssl_ca:
        connect_args = {"ssl": {"ca": settings.db_ssl_ca}}

engine = create_engine(
    settings.database_url,
    connect_args=connect_args,
    **engine_kwargs,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ensure_schema_migrations() -> None:
    """Safely add new columns to existing orders table (MySQL & SQLite)."""
    inspector = inspect(engine)
    if not inspector.has_table("orders"):
        return
    existing = {col["name"] for col in inspector.get_columns("orders")}
    additions = [
        ("customer_id", "INT NULL"),
        ("courier_name", "VARCHAR(120) NULL"),
        ("tracking_number", "VARCHAR(120) NULL"),
        ("tracking_url", "VARCHAR(500) NULL"),
        ("shipped_at", "DATETIME NULL"),
        ("delivered_at", "DATETIME NULL"),
    ]
    with engine.begin() as conn:
        for col_name, col_type in additions:
            if col_name not in existing:
                conn.execute(text(f"ALTER TABLE orders ADD COLUMN {col_name} {col_type}"))

