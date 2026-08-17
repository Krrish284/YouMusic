from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator
from functools import lru_cache


class Settings(BaseSettings):
    DATABASE_URL: str = ""
    DIRECT_URL: str = ""
    JWT_SECRET: str = "change-me-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRY_HOURS: int = 168
    CORS_ORIGINS: str = "http://localhost:3000"
    YT_DLP_COOKIES_PATH: str = ""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @field_validator("JWT_EXPIRY_HOURS", mode="before")
    @classmethod
    def _default_empty_expiry(cls, v):
        # Guard against an env var that's set but left blank (e.g. "" in
        # Vercel's dashboard) — treat it the same as unset, rather than
        # crashing the whole app on startup.
        if v in (None, ""):
            return 168
        return v

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()