"""Startup connection report, printed to the terminal via the normal logger."""

import asyncio
import logging

from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncEngine

from src.config.env_config import settings
from src.core.container import Container

logger = logging.getLogger(__name__)

CHECK_TIMEOUT_SECONDS = 5


def _report(name: str, ok: bool, target: str) -> None:
    if ok:
        logger.info("%-10s: CONNECTED (%s)", name, target)
    else:
        logger.warning("%-10s: DISCONNECTED (%s)", name, target)


async def log_connection_status(
    container: Container, redis: Redis, db_engine: AsyncEngine
) -> None:
    """Probe Redis and PostgreSQL once and log each status. Never fails startup."""
    if not settings.startup_check_enabled:
        return

    redis_args = redis.connection_pool.connection_kwargs
    redis_target = f"{redis_args.get('host')}:{redis_args.get('port')}"
    url = db_engine.url
    db_target = f"{url.host}:{url.port}/{url.database}"  # no credentials

    try:
        snapshot = await asyncio.wait_for(
            container.health_service.check_health(), timeout=CHECK_TIMEOUT_SECONDS
        )
    except Exception:
        logger.exception("Startup connection check failed")
        return

    _report("Redis", snapshot.redis_ok, redis_target)
    _report("PostgreSQL", snapshot.database_ok, db_target)
