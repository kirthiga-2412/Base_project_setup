import os

# Settings are validated at import time; give them safe defaults for tests.
os.environ.setdefault("REDIS_USERNAME", "test")
os.environ.setdefault("REDIS_PASSWORD", "test")
os.environ.setdefault("DATABASE_URL", "postgresql+asyncpg://test:test@localhost:1/test")
# Tests must not touch the network.
os.environ.setdefault("STARTUP_CHECK_ENABLED", "false")
