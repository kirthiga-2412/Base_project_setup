---
name: backend-feature
description: Use when adding or changing anything in the FastAPI backend (backend/src) — a new feature, endpoint, schema, repository, service, or DI wiring. Enforces the feature-based layered architecture (controller → service → repository + transformer), class-based dependency injection, Pydantic validation, and try/except in every layer.
---

# Backend feature architecture (FastAPI)

Code lives directly in `backend/src/` (there is NO `src/backend/` package). Import as `src.<...>`.
Run: `uv run python -m src` · test: `uv run pytest` · lint: `uv run ruff check --fix . && uv run ruff format .`

## Layout — one folder per feature

```
backend/src/
├── main.py              # create_app(): lifespan, CORS, error handlers, api_router
├── router.py            # aggregates feature routers under /api/v1
├── config/              # env, database (engine, session factory, Base), redis, logging
├── core/                # startup_checks.py (logs Redis/Postgres status at boot), models.py (ORM registry for Alembic), container.py (singleton composition root), dependencies.py, exceptions.py, schema.py, error_handlers.py
└── features/<feature>/
    ├── router.py        # APIRouter + route functions (thin: only call the controller)
    ├── controller.py    # class <F>Controller  – HTTP concerns, status codes
    ├── service.py       # class <F>Service     – business logic ONLY
    ├── repository.py    # class <F>Repository  – database/redis logic ONLY
    ├── transformer.py   # class <F>Transformer – internal types ⇄ API schemas
    ├── schema.py        # ALL Pydantic request/response models
    ├── types.py         # dataclasses, Literals, enums, TypedDicts (non-Pydantic types)
    ├── models.py        # SQLAlchemy 2.0 ORM models (Mapped / mapped_column) inheriting `Base`
    └── (no factory/dependencies files — wiring lives in src/core/container.py)
```

Reference implementation: `features/health/`. Copy its shape.

## Rules (strict)

1. **Every endpoint has controller + service + repository** (+ transformer, schema). No logic in `router.py`.
2. **Classes + singleton dependency injection.** Controller, service, repository and transformer are
   **singletons**: built once at startup by `src/core/container.py` (`Container`, created in `lifespan`,
   stored on `app.state.container`) which constructs repository → service → controller for each feature. Layers receive collaborators through
   `__init__`; never instantiate collaborators or import global clients inside a method.
   Routes receive the container via `ContainerDep` (`src/core/dependencies.py`) and call
   `container.<f>_controller.<method>(...)`. If `container.py` nears 300 lines, split it into
   per-feature builder functions.
   Because they are shared across requests:
   - NO per-request state on `self` (no user, request, or open session stored on the instance).
   - Repositories hold long-lived infra only (engine / `session_factory` / Redis) and open a short-lived
     `async with self._session_factory() as session:` inside each method.
     Pass request data as method arguments.
   - `get_db` / `DbSessionDep` (`src/core/dependencies.py`) yields a per-request `AsyncSession` (rollback on
     error, always closed). Use it only when one transaction must span several repositories/calls;
     otherwise let the repository manage its own session.
3. **Responsibilities**
   - Repository: queries/commands only. Catches `SQLAlchemyError`/`RedisError` → raises `RepositoryError`.
   - Service: business rules/orchestration. Catches `AppError` (re-raise) and anything else → `ServiceError`.
     Raises `NotFoundError`/`ConflictError`/`BadRequestError` for domain outcomes.
   - Controller: calls service, applies the transformer, sets status codes. Catches `AppError` (re-raise)
     and anything else → `AppError`. Never touches the DB.
   - Transformer: pure conversion (ORM/dataclass → response schema, request schema → internal type).
4. **try/except in all three layers**, always `logger.exception(...)` for unexpected errors and
   `raise X(...) from exc`. Never swallow silently; never leak internals in messages.
   `core/error_handlers.py` turns `AppError`, validation errors (422), HTTP errors (404…) and unhandled
   exceptions into ONE body shape: `{"status_code": 500, "error": "Internal Server Error", "message": "Unexpected error happened"}`
   (`ErrorResponse` in `core/schema.py`; `error` is the HTTP reason phrase). Never return ad-hoc error dicts.
   Exceptions in `core/exceptions.py` hardcode `status_code` and `error` per class — callers pass ONLY the
   message (`raise NotFoundError("Exam 42 not found")`). Need a new status? Add a new `AppError` subclass there.
5. **Every route declares an explicit, unique camelCase `operation_id`** (`@router.get("", operation_id="getHealth")`):
   it becomes the generated frontend SDK method name. Also give `summary=` and `tags=` (the tag becomes the SDK API class).
   `src/export_openapi.py` and `tests/test_openapi.py` fail if one is missing or duplicated.
6. **Pydantic everywhere at the boundary.** Request bodies/queries and `response_model=` are Pydantic
   classes defined in the feature's `schema.py`, inheriting `RequestSchema` / `ResponseSchema` from
   `src/core/schema.py`. FastAPI then validates input and serialises output automatically.
   Declare error responses with `responses={...}`.
7. **Types**: anything that is not a Pydantic model (dataclasses, `Literal` aliases, enums) goes in `types.py`.
   Fully type-annotate every function. Python ≥ 3.12 syntax.
8. **Async all the way** (asyncpg / redis.asyncio). Versioned prefix `/api/v1` is applied once in `src/router.py`.
9. **Max 300 lines per file.** Split by responsibility before reaching it.
10. Settings come only from `src/config/env_config.py`. Add new env vars there AND to `.env.example` + README.

## Adding a feature — checklist

1. `mkdir src/features/<name>` with `__init__.py` and the files above.
2. Write `types.py`, `schema.py`, then `repository.py` → `service.py` → `transformer.py` → `controller.py`.
3. Register the repository → service → controller chain in `Container` (`src/core/container.py`), then write `router.py`.
4. `include_router` it in `src/router.py`.
5. Tests in `tests/features/<name>/`: build a controller around a fake repository and set
   `app.dependency_overrides[get_<f>_controller]` so tests don't need Redis/Postgres. Cover success, 4xx validation, and error paths.
6. Add the matching SDK module + feature on the frontend (see the `frontend-feature` skill).
7. Run ruff + pytest before finishing.

## Database & migrations (SQLAlchemy 2.0 async + asyncpg + Alembic)

- `DATABASE_URL` (scheme `postgresql+asyncpg://`) is read only via `src/config/env_config.py`.
- `src/config/database_config.py`: `Base(AsyncAttrs, DeclarativeBase)`, `get_db_engine()` (`pool_pre_ping`, pooling),
  `get_session_factory()` (`async_sessionmaker(expire_on_commit=False)`). Engine + factory are created once in `lifespan`.
- Models: `features/<f>/models.py`, 2.0 style (`Mapped[...] = mapped_column(...)`), inherit `Base`.
  **Every new model MUST be imported in `src/core/models.py`** — Alembic autogenerate only sees what that file imports.
- Alembic lives in `backend/alembic/` (async template). `alembic/env.py` takes the URL from settings
  (never put credentials in `alembic.ini`), uses `Base.metadata`, and sets `compare_type` + `compare_server_default`.
- Workflow after changing a model (run from `backend/`, Postgres up via `docker compose up -d postgres`):
  ```bash
  uv run alembic revision --autogenerate -m "describe_change"   # then REVIEW the generated file
  uv run alembic upgrade head
  uv run alembic check                                          # should say: No new upgrade operations detected
  ```
  Never edit the DB schema by hand or with `create_all`; always go through a migration. Commit the migration file.

## OpenAPI export (feeds the frontend SDK)

`uv run python -m src.export_openapi [path]` writes FastAPI's own `app.openapi()` to JSON (no `.env`/services needed).
The frontend runs it as part of `npm run sdk`. After changing any route, request/response schema or `operation_id`,
run `npm run sdk` in `frontend/` and commit the regenerated files. Don't hand-write OpenAPI definitions.
