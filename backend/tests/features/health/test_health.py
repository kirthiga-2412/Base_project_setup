from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from src.core.dependencies import get_container
from src.features.health.controller import HealthController
from src.features.health.repository import HealthRepository
from src.features.health.service import HealthService
from src.features.health.transformer import HealthTransformer
from src.main import app


class FakeRepository(HealthRepository):
    def __init__(self, redis_ok: bool, database_ok: bool) -> None:
        self._result = (redis_ok, database_ok)

    async def probe(self) -> tuple[bool, bool]:
        return self._result


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def _use(repository: HealthRepository) -> None:
    controller = HealthController(HealthService(repository), HealthTransformer())
    fake_container = SimpleNamespace(health_controller=controller)
    app.dependency_overrides[get_container] = lambda: fake_container


def _override(redis_ok: bool, database_ok: bool) -> None:
    _use(FakeRepository(redis_ok, database_ok))


def test_healthy(client: TestClient) -> None:
    _override(True, True)
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "redis": "connected",
        "database": "connected",
    }


def test_unhealthy_returns_503(client: TestClient) -> None:
    _override(True, False)
    response = client.get("/api/v1/health")
    assert response.status_code == 503
    assert response.json() == {
        "status": "unhealthy",
        "redis": "connected",
        "database": "disconnected",
    }


def test_repository_failure_returns_error_body(client: TestClient) -> None:
    class Broken(FakeRepository):
        async def probe(self):
            from src.core.exceptions import RepositoryError

            raise RepositoryError("boom")

    _use(Broken(True, True))
    response = client.get("/api/v1/health")
    assert response.status_code == 500
    assert response.json() == {
        "status_code": 500,
        "error": "Internal Server Error",
        "message": "boom",
    }


def test_unknown_route_uses_error_shape(client: TestClient) -> None:
    response = client.get("/api/v1/nope")
    assert response.status_code == 404
    assert set(response.json()) == {"status_code", "error", "message"}
