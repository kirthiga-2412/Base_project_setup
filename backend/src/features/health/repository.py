import logging

from redis.asyncio import Redis
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncEngine

from src.core.exceptions import RepositoryError

logger = logging.getLogger(__name__)


class HealthRepository:
    """Data-store access only: probes Redis and PostgreSQL. No business rules."""

    def __init__(self, redis: Redis, db_engine: AsyncEngine) -> None:
        self._redis = redis
        self._db_engine = db_engine

    async def ping_redis(self) -> bool:
        try:
            return bool(await self._redis.ping())
        except Exception:
            logger.warning("Redis health check failed", exc_info=True)
            return False

    async def ping_database(self) -> bool:
        try:
            async with self._db_engine.connect() as conn:
                await conn.execute(text("SELECT 1"))
            return True
        except Exception:
            logger.warning("Database health check failed", exc_info=True)
            return False

    async def probe(self) -> tuple[bool, bool]:
        """Return (redis_ok, database_ok)."""
        try:
            return await self.ping_redis(), await self.ping_database()
        except Exception as exc:
            logger.exception("Health probe crashed")
            raise RepositoryError("Health probe failed") from exc
