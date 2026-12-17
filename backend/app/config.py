from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    env: str = "development"
    expo_mode: bool = True
    database_url: str = "sqlite:///./jalrakshak.db"
    backend_cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    session_secret: str = "dev-only-ephemeral-session-secret-change-in-prod"
    session_ttl_minutes: int = 480
    session_idle_minutes: int = 60
    ip_hash_salt: str = "jalrakshak-local-audit-salt"
    admin_email: str = ""
    admin_initial_password: str = ""
    device_offline_seconds: int = 20

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.backend_cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
