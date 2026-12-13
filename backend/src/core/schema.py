"""Shared Pydantic base models.

Every request/response model in a feature's `schema.py` inherits from one of these,
so FastAPI validates input and serialises output automatically.
"""

from pydantic import BaseModel, ConfigDict


class RequestSchema(BaseModel):
    """Base for request bodies/queries: unknown fields are rejected."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class ResponseSchema(BaseModel):
    """Base for responses: can be built straight from attribute objects."""

    model_config = ConfigDict(from_attributes=True)


class ErrorResponse(ResponseSchema):
    """Shape of EVERY error the API returns.

    Example: {"status_code": 500, "error": "Internal Server Error",
              "message": "Unexpected error happened"}
    """

    status_code: int
    error: str
    message: str
