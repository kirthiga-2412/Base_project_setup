"""Export the FastAPI OpenAPI spec to a JSON file.

    uv run python -m src.export_openapi [OUTPUT_PATH]

The spec is produced by FastAPI itself (`app.openapi()`), so it always mirrors the
routes and Pydantic schemas — nothing is maintained by hand. Exits non-zero if any
route lacks an explicit `operation_id` or two routes share one.
"""

import json
import os
import sys
from collections import Counter
from pathlib import Path

from fastapi import FastAPI
from fastapi.routing import APIRoute

DEFAULT_OUTPUT = Path("openapi.json")

# Settings validate at import time; exporting needs neither a .env nor services.
_ENV_DEFAULTS = {
    "REDIS_USERNAME": "export",
    "REDIS_PASSWORD": "export",
    "DATABASE_URL": "postgresql+asyncpg://export:export@localhost:5432/export",
}


def find_operation_id_problems(app: FastAPI) -> list[str]:
    """Return a human-readable problem for every missing/duplicate operation_id."""
    routes = [r for r in app.routes if isinstance(r, APIRoute) and r.include_in_schema]
    problems = [
        f"{sorted(r.methods)} {r.path}: missing explicit operation_id"
        for r in routes
        if not r.operation_id
    ]
    counts = Counter(r.operation_id for r in routes if r.operation_id)
    problems += [
        f"operation_id '{op_id}' is used {n} times"
        for op_id, n in counts.items()
        if n > 1
    ]
    return problems


def export_openapi(app: FastAPI, output: Path) -> None:
    problems = find_operation_id_problems(app)
    if problems:
        raise SystemExit("OpenAPI export failed:\n  " + "\n  ".join(problems))

    output.parent.mkdir(parents=True, exist_ok=True)
    spec = app.openapi()
    output.write_text(json.dumps(spec, indent=2, ensure_ascii=False) + "\n")


def main(argv: list[str]) -> int:
    for key, value in _ENV_DEFAULTS.items():
        os.environ.setdefault(key, value)

    from src.main import app  # imported late so the defaults above apply

    output = Path(argv[1]) if len(argv) > 1 else DEFAULT_OUTPUT
    export_openapi(app, output)
    print(f"OpenAPI spec written to {output}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
