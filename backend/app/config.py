from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Macche Dubati API"
    environment: str = "development"
    cors_origins: str = "http://localhost:4200,http://127.0.0.1:4200"

    database_url: str = "sqlite:///./macche_dubati.db"
    db_ssl_ca: str = ""

    jwt_secret_key: str = "dev-secret-change-in-production-macche-dubati-key"
    jwt_expire_minutes: int = 720
    admin_email: str = "admin@macchedubati.in"
    admin_password: str = "ChangeMe123!"

    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""
    razorpay_webhook_secret: str = ""

    reservation_ttl_minutes: int = 15

    otp_ttl_minutes: int = 10
    otp_max_attempts: int = 5
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from_email: str = "no-reply@macchedubati.in"
    smtp_from_name: str = "Macche Dubati"

    cloudinary_cloud_name: str = ""
    cloudinary_api_key: str = ""
    cloudinary_api_secret: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def is_mysql(self) -> bool:
        return self.database_url.startswith("mysql")

    @property
    def razorpay_configured(self) -> bool:
        return bool(
            self.razorpay_key_id
            and self.razorpay_key_secret
            and not self.razorpay_key_id.endswith("xxxxxxxxxxxxxx")
        )

    @property
    def cloudinary_configured(self) -> bool:
        return bool(
            self.cloudinary_cloud_name
            and self.cloudinary_api_key
            and self.cloudinary_api_secret
        )

    @property
    def smtp_configured(self) -> bool:
        return bool(self.smtp_host and self.smtp_user and self.smtp_password)


@lru_cache
def get_settings() -> Settings:
    return Settings()
