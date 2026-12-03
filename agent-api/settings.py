"""Process configuration, read from the environment only."""

from __future__ import annotations

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="ASOS_", env_file=".env", extra="ignore")

    service_name: str = "agent-api"
    version: str = "0.1.0"
    environment: str = "local"
    allowed_origins: list[str] = ["http://localhost:3000", "http://localhost:8080"]
    request_timeout_seconds: float = 30.0


@lru_cache
def get_settings() -> Settings:
    return Settings()
