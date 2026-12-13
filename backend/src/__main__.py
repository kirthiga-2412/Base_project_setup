"""Entrypoint: `uv run python -m src` starts uvicorn using settings from .env."""

import uvicorn

from src.config.env_config import settings


def main() -> None:
    uvicorn.run("src.main:app", host=settings.app_host, port=settings.app_port)


if __name__ == "__main__":
    main()
