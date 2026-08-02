import os
import pytest
from fastapi.testclient import TestClient

# Use an isolated test database so pytest runs don't touch your dev DB.
os.environ["DATABASE_URL"] = "sqlite:///./test_logsage.db"

from main import app  # noqa: E402


@pytest.fixture()
def client():
    # TestClient must be used as a context manager for FastAPI's startup
    # event (which creates tables via init_db()) to actually run.
    with TestClient(app) as c:
        yield c


@pytest.fixture(autouse=True, scope="session")
def cleanup_test_db():
    yield
    if os.path.exists("test_logsage.db"):
        os.remove("test_logsage.db")
