from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_host: str = "0.0.0.0"
    app_port: int = 8000

    redis_host: str = "localhost"
    redis_port: int = 6379
    redis_username: str
    redis_password: str
    redis_db: int = 0
    redis_ssl: bool = False

    database_url: str

    startup_check_enabled: bool = True

    cors_origins: list[str] = ["http://localhost:5173"]

    log_level: str = "INFO"
    loki_url: str = "http://localhost:3100/loki/api/v1/push"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
