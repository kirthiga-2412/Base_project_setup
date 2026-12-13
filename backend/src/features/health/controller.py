import logging

from fastapi import Response, status

from src.core.exceptions import AppError
from src.features.health.schema import HealthResponse
from src.features.health.service import HealthService
from src.features.health.transformer import HealthTransformer

logger = logging.getLogger(__name__)


class HealthController:
    """HTTP layer: calls the service, transforms, sets status codes."""

    def __init__(self, service: HealthService, transformer: HealthTransformer) -> None:
        self._service = service
        self._transformer = transformer

    async def check(self, response: Response) -> HealthResponse:
        try:
            snapshot = await self._service.check_health()
            if not snapshot.healthy:
                response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
            return self._transformer.to_response(snapshot)
        except AppError:
            raise
        except Exception as exc:
            logger.exception("Unexpected error in health controller")
            raise AppError("Health check failed") from exc
