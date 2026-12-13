from fastapi import FastAPI

from src.export_openapi import find_operation_id_problems
from src.main import app


def test_every_route_has_unique_explicit_operation_id() -> None:
    assert find_operation_id_problems(app) == []


def test_missing_and_duplicate_operation_ids_are_reported() -> None:
    bad = FastAPI()

    @bad.get("/a")
    async def a() -> None: ...

    @bad.get("/b", operation_id="same")
    async def b() -> None: ...

    @bad.get("/c", operation_id="same")
    async def c() -> None: ...

    problems = find_operation_id_problems(bad)
    assert any("missing explicit operation_id" in p for p in problems)
    assert any("'same' is used 2 times" in p for p in problems)
