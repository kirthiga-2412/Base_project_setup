"""Composition root: every repository/service/controller is a singleton built here.

Rules for singletons: no per-request state on `self`, and repositories hold the
long-lived engine/client (never an open session — open one inside each method).
"""

from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker

from src.features.health.controller import HealthController
from src.features.health.repository import HealthRepository
from src.features.health.service import HealthService
from src.features.health.transformer import HealthTransformer


class Container:
    def __init__(
        self,
        redis: Redis,
        db_engine: AsyncEngine,
        session_factory: async_sessionmaker[AsyncSession],
    ) -> None:
        # --- health ---
        health_repository = HealthRepository(redis=redis, db_engine=db_engine)
        self.health_service = HealthService(repository=health_repository)
        self.health_controller = HealthController(
            service=self.health_service, transformer=HealthTransformer()
        )

        # --- next feature: repository -> service -> controller, same pattern ---
