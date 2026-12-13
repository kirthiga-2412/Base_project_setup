from src.core.schema import ResponseSchema
from src.features.health.types import ComponentStatus, OverallStatus


class HealthResponse(ResponseSchema):
    status: OverallStatus
    redis: ComponentStatus
    database: ComponentStatus
