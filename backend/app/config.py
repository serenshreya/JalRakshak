from functools import lru_cache
from typing import Literal
from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    env: str = "development"
    expo_mode: bool = True
    database_url: str = "sqlite:///./jalrakshak.db"
    backend_cors_origins: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173",
        validation_alias=AliasChoices("CORS_ORIGINS", "BACKEND_CORS_ORIGINS"),
    )
    session_secret: str = Field(
        default="dev-only-ephemeral-session-secret-change-in-prod",
        validation_alias=AliasChoices("SECRET_KEY", "SESSION_SECRET"),
    )
    session_ttl_minutes: int = 480
    session_idle_minutes: int = 60
    cookie_samesite: Literal["lax", "strict", "none"] = "lax"
    ip_hash_salt: str = "jalrakshak-local-audit-salt"
    site_url: str = "http://localhost:5173"
    contact_email: str = ""
    openalex_api_key: str = ""
    admin_email: str = ""
    admin_initial_password: str = ""
    device_offline_seconds: int = 20

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.backend_cors_origins.split(",") if o.strip()]

    @property
    def normalized_database_url(self) -> str:
        url = self.database_url.strip()
        if url.startswith("postgres://"):
            return "postgresql+psycopg://" + url[len("postgres://") :]
        if url.startswith("postgresql://") and "+psycopg" not in url:
            return "postgresql+psycopg://" + url[len("postgresql://") :]
        return url


@lru_cache
def get_settings() -> Settings:
    return Settings()
