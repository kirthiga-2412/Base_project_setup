from dataclasses import dataclass
from typing import Literal

ComponentStatus = Literal["connected", "disconnected"]
OverallStatus = Literal["healthy", "unhealthy"]


@dataclass(frozen=True, slots=True)
class HealthSnapshot:
    """Internal (non-HTTP) result of probing the infrastructure."""

    redis_ok: bool
    database_ok: bool

    @property
    def healthy(self) -> bool:
        return self.redis_ok and self.database_ok
