"""Model registry: import EVERY feature's ORM models here.

Alembic imports `Base` from this module, so a model that is not imported below
is invisible to autogenerate. Example:

    from src.features.exam.models import Exam
"""

from src.config.database_config import Base

__all__ = ["Base"]
