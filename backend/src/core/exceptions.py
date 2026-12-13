"""Application exception hierarchy.

Each class hardcodes its `status_code` and `error`; callers pass only the message:
    raise NotFoundError("Exam 42 not found")

Each layer catches low-level errors and re-raises the matching AppError subclass,
so the layer above never has to know about SQLAlchemy / Redis / etc.
"""


class AppError(Exception):
    """Base class for every error this application raises on purpose."""

    status_code: int = 500
    error: str = "Internal Server Error"

    def __init__(self, message: str = "Unexpected error happened") -> None:
        super().__init__(message)
        self.message = message


class RepositoryError(AppError):
    """Raised by the repository layer when a data-store operation fails."""

    status_code = 500
    error = "Internal Server Error"


class ServiceError(AppError):
    """Raised by the service layer when a business operation fails."""

    status_code = 500
    error = "Internal Server Error"


class BadRequestError(AppError):
    status_code = 400
    error = "Bad Request"


class NotFoundError(AppError):
    status_code = 404
    error = "Not Found"


class ConflictError(AppError):
    status_code = 409
    error = "Conflict"
