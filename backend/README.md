# Backend API

A FastAPI backend with Redis and PostgreSQL (via SQLAlchemy async ORM) connectivity, exposing a health endpoint that reports the status of both dependencies, and structured logging shipped to Loki/Grafana.

## Project structure

```
backend/
├── compose.yaml                 # Docker Compose services: Redis, PostgreSQL, Loki, Grafana
├── grafana/
│   └── provisioning/
│       └── datasources/
│           └── loki.yaml         # Auto-provisions the Loki datasource in Grafana
├── alembic.ini                   # Alembic config (DB URL comes from .env, not this file)
├── alembic/                      # async migrations: env.py + versions/
├── pyproject.toml                # Project metadata, dependencies, ruff config
├── uv.lock                       # Locked dependency versions (managed by uv)
├── .python-version               # Python version pinned for the project (3.12)
├── .pre-commit-config.yaml       # Pre-commit hooks (ruff lint + format)
├── .env                          # Local environment variables (git-ignored, not committed)
├── .env.example                  # Template for required environment variables
├── .gitignore
├── README.md
├── src/                          # code lives directly here (imported as `src.*`)
│   ├── __main__.py               # `uv run python -m src` -> uvicorn
│   ├── main.py                   # create_app(): lifespan, CORS, error handlers
│   ├── export_openapi.py         # `python -m src.export_openapi [path]` -> OpenAPI JSON (used by the frontend SDK)
│   ├── router.py                 # mounts feature routers under /api/v1
│   ├── config/                   # env (Pydantic Settings), redis, database, logging
│   ├── core/                     # models.py (ORM registry for Alembic), Container (singleton wiring), exceptions, base schemas, error handlers
│   └── features/
│       └── health/               # one folder per feature
│           ├── router.py         # route bindings (thin)
│           ├── controller.py     # HTTP layer
│           ├── service.py        # business logic
│           ├── repository.py     # database / redis access
│           ├── transformer.py    # internal types -> API schemas
│           ├── schema.py         # Pydantic request/response models
│           └── types.py          # dataclasses / Literals
└── tests/
    └── features/health/test_health.py   # uses dependency overrides (no Redis/Postgres needed)
```

Architecture rules are in `.claude/skills/backend-feature/SKILL.md`.

## Prerequisites

- Python 3.12
- [uv](https://docs.astral.sh/uv/) for dependency management
- Docker + Docker Compose (to run Redis, PostgreSQL, Loki and Grafana locally)

## Setup

1. **Clone the repo and move into it**

   ```bash
   cd backend
   ```

2. **Create your `.env` file**

   Copy the example file and fill in real values:

   ```bash
   cp .env.example .env
   ```

   | Variable | Description |
   |---|---|
   | `APP_HOST` | Host the backend binds to (default `0.0.0.0`) |
   | `APP_PORT` | Port the backend binds to (default `8000`) |
   | `REDIS_HOST` | Redis host (default `localhost`) |
   | `REDIS_PORT` | Redis port (default `6379`) |
   | `REDIS_USERNAME` | Redis ACL username |
   | `REDIS_PASSWORD` | Redis ACL password |
   | `REDIS_DB` | Redis logical DB number |
   | `REDIS_SSL` | Whether to use TLS for Redis (`true`/`false`) |
   | `POSTGRES_USER` | Username used to initialize the Postgres container |
   | `POSTGRES_PASSWORD` | Password used to initialize the Postgres container |
   | `POSTGRES_DB` | Database name created in the Postgres container |
   | `DATABASE_URL` | Full SQLAlchemy async connection string the app uses, e.g. `postgresql+asyncpg://postgres:postgres@localhost:5433/backend` |
   | `CORS_ORIGINS` | JSON list of allowed browser origins (default `["http://localhost:5173"]`) |
   | `STARTUP_CHECK_ENABLED` | Log Redis/PostgreSQL connection status in the terminal at startup (default `true`) |
   | `LOG_LEVEL` | Minimum log level for the app (default `INFO`) |
   | `LOKI_URL` | Loki push endpoint the app ships logs to (default `http://localhost:3100/loki/api/v1/push`) |
   | `GRAFANA_ADMIN_USER` | Grafana login username, created on the container's first start |
   | `GRAFANA_ADMIN_PASSWORD` | Grafana login password, created on the container's first start |

   > Postgres is exposed on host port `5433` (not the default `5432`) to avoid clashing with any other local Postgres instance.

   Make sure the credentials inside `DATABASE_URL` match `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB`.

   > `GRAFANA_ADMIN_USER`/`GRAFANA_ADMIN_PASSWORD` only take effect the first time the `grafana` container starts (they seed the account in its data volume). If you change them later, remove the volume to re-seed: `docker compose rm -sf grafana && docker volume rm backend_grafana_data && docker compose up -d grafana`.

3. **Start Redis, PostgreSQL, Loki and Grafana**

   ```bash
   docker compose up -d
   ```

4. **Install dependencies**

   ```bash
   uv sync
   ```

5. **Run the app**

   ```bash
   uv run python -m src
   ```

   This starts uvicorn using `APP_HOST` / `APP_PORT` from `.env`. For local development with auto-reload, use uvicorn directly (reads the same host/port from `.env` via settings is not supported with `--reload` flags, so pass them explicitly if you changed the defaults):

   ```bash
   uv run uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
   ```

   On startup the terminal prints the connection status of each dependency, e.g.:

   ```
   Redis     : CONNECTED (localhost:6379)
   PostgreSQL: CONNECTED (localhost:5433/backend)
   ```

   (`DISCONNECTED` is logged as a warning; the app still starts.)

   The API will be available at `http://localhost:8000` (or whatever `APP_PORT` you set).

6. **Create the database schema (Alembic)**

   ```bash
   uv run alembic upgrade head
   ```

   After changing a model (and importing it in `src/core/models.py`):

   ```bash
   uv run alembic revision --autogenerate -m "describe_change"   # review the generated file
   uv run alembic upgrade head
   ```

7. **Check the health endpoint**

   ```bash
   curl http://localhost:8000/api/v1/health
   ```

   Example response:

   ```json
   {"status": "healthy", "redis": "connected", "database": "connected"}
   ```

   Returns HTTP `200` when both Redis and PostgreSQL are reachable, or `503` with `"status": "unhealthy"` if either is down.

## Viewing application logs

The app logs to two places at once:

- **Your terminal** — every log line prints to stdout wherever you run `uv run python -m src` / `uvicorn`.
- **Grafana** at [http://localhost:3000](http://localhost:3000):
  1. Log in with `GRAFANA_ADMIN_USER` / `GRAFANA_ADMIN_PASSWORD` from your `.env` (e.g. `admin` / whatever you set).
  2. Open the left sidebar → **Explore** (compass icon).
  3. Make sure the **Loki** datasource is selected at the top (it's pre-provisioned and set as default).
  4. Enter this query and run it:

     ```
     {service="backend"}
     ```

  This shows every log line the app has shipped, including startup/shutdown events and each health check result.

You can also query Loki directly without Grafana:

```bash
curl -G -s "http://localhost:3100/loki/api/v1/query_range" \
  --data-urlencode 'query={service="backend"}'
```

## Running tests

Tests use FastAPI dependency overrides, so no Redis/PostgreSQL is needed:

```bash
uv run pytest
```

## Linting / formatting

```bash
uv run ruff check --fix
uv run ruff format
```

Pre-commit hooks run these automatically on each commit:

```bash
uv run pre-commit install
```
