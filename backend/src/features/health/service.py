import logging

from src.core.exceptions import AppError, ServiceError
from src.features.health.repository import HealthRepository
from src.features.health.types import HealthSnapshot

logger = logging.getLogger(__name__)


class HealthService:
    """Business logic: decides what 'healthy' means."""

    def __init__(self, repository: HealthRepository) -> None:
        self._repository = repository

    async def check_health(self) -> HealthSnapshot:
        try:
            redis_ok, database_ok = await self._repository.probe()
            snapshot = HealthSnapshot(redis_ok=redis_ok, database_ok=database_ok)
            logger.info(
                "Health check result: redis=%s database=%s healthy=%s",
                snapshot.redis_ok,
                snapshot.database_ok,
                snapshot.healthy,
            )
            return snapshot
        except AppError:
            raise
        except Exception as exc:
            logger.exception("Health check failed")
            raise ServiceError("Could not evaluate application health") from exc
