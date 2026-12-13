from src.features.health.schema import HealthResponse
from src.features.health.types import ComponentStatus, HealthSnapshot


class HealthTransformer:
    """Converts internal types into API schemas."""

    @staticmethod
    def _component(ok: bool) -> ComponentStatus:
        return "connected" if ok else "disconnected"

    @classmethod
    def to_response(cls, snapshot: HealthSnapshot) -> HealthResponse:
        return HealthResponse(
            status="healthy" if snapshot.healthy else "unhealthy",
            redis=cls._component(snapshot.redis_ok),
            database=cls._component(snapshot.database_ok),
        )
