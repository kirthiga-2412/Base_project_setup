"""Providers for the singleton Container and per-request DB sessions."""

from collections.abc import AsyncGenerator
from typing import Annotated

from fastapi import Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.container import Container


def get_container(request: Request) -> Container:
    return request.app.state.container


async def get_db(request: Request) -> AsyncGenerator[AsyncSession, None]:
    """One session per request; rolls back on error, always closes.

    Use only when a request-scoped unit of work is needed (e.g. a transaction
    spanning several repositories). Singleton repositories normally open their
    own short-lived session from the session factory instead.
    """
    async with request.app.state.session_factory() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise


ContainerDep = Annotated[Container, Depends(get_container)]
DbSessionDep = Annotated[AsyncSession, Depends(get_db)]
