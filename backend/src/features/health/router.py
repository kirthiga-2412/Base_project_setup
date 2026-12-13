from fastapi import APIRouter, Response

from src.core.dependencies import ContainerDep
from src.features.health.schema import HealthResponse

router = APIRouter(prefix="/health", tags=["Health"])


@router.get(
    "",
    operation_id="getHealth",
    summary="Check application health",
    response_model=HealthResponse,
    responses={503: {"model": HealthResponse}},
)
async def health_check(response: Response, container: ContainerDep) -> HealthResponse:
    return await container.health_controller.check(response)
