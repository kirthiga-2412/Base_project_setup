import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.config.database_config import get_db_engine, get_session_factory
from src.config.env_config import settings
from src.config.logging_config import setup_logging
from src.config.redis_config import get_redis_client
from src.core.container import Container
from src.core.error_handlers import register_error_handlers
from src.core.startup_checks import log_connection_status
from src.router import api_router

setup_logging()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    redis_client = get_redis_client()
    db_engine = get_db_engine()
    session_factory = get_session_factory(db_engine)

    app.state.session_factory = session_factory
    app.state.container = Container(
        redis=redis_client, db_engine=db_engine, session_factory=session_factory
    )

    await log_connection_status(
        container=app.state.container, redis=redis_client, db_engine=db_engine
    )
    logger.info("Application startup complete")
    try:
        yield
    finally:
        await redis_client.aclose()
        await db_engine.dispose()
        logger.info("Application shutdown complete")


def create_app() -> FastAPI:
    app = FastAPI(title="Backend API", version="1.0.0", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    register_error_handlers(app)
    app.include_router(api_router)
    return app


app = create_app()
