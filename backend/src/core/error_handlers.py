import logging
from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from src.core.exceptions import AppError
from src.core.schema import ErrorResponse

logger = logging.getLogger(__name__)


def build_error_response(
    status_code: int, message: str, error: str | None = None
) -> JSONResponse:
    """Single place that produces the {status_code, error, message} body.

    `error` defaults to the HTTP reason phrase (used for framework-raised errors).
    """
    body = ErrorResponse(
        status_code=status_code,
        error=error or HTTPStatus(status_code).phrase,
        message=message,
    )
    return JSONResponse(status_code=status_code, content=body.model_dump())


async def app_error_handler(_: Request, exc: AppError) -> JSONResponse:
    return build_error_response(exc.status_code, exc.message, exc.error)


async def http_exception_handler(
    _: Request, exc: StarletteHTTPException
) -> JSONResponse:
    return build_error_response(exc.status_code, str(exc.detail))


async def validation_error_handler(
    _: Request, exc: RequestValidationError
) -> JSONResponse:
    message = "; ".join(
        f"{'.'.join(str(part) for part in err['loc'])}: {err['msg']}"
        for err in exc.errors()
    )
    return build_error_response(422, message)


async def unhandled_error_handler(_: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error", exc_info=exc)
    return build_error_response(500, "Unexpected error happened")


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, app_error_handler)  # type: ignore[arg-type]
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)  # type: ignore[arg-type]
    app.add_exception_handler(RequestValidationError, validation_error_handler)  # type: ignore[arg-type]
    app.add_exception_handler(Exception, unhandled_error_handler)
