"""Health and readiness endpoints."""

from __future__ import annotations

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from main import app


@pytest.fixture(scope="module")
def client() -> Iterator[TestClient]:
    # The context manager runs the lifespan hook, which wires app.state.
    with TestClient(app) as test_client:
        yield test_client


def test_healthz_reports_ok(client: TestClient) -> None:
    response = client.get("/healthz")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "agent-api"
    assert body["version"] == "0.1.0"


def test_root_advertises_docs_and_health(client: TestClient) -> None:
    body = client.get("/").json()

    assert body["docs"] == "/docs"
    assert body["health"] == "/healthz"


def test_readyz_lists_router_chain_and_agent_roster(client: TestClient) -> None:
    response = client.get("/readyz")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ready"
    assert body["providers"][0] == "gemini"
    assert set(body["agents"]) == {"planner", "researcher", "builder", "reviewer", "reporter"}


def test_unknown_path_is_404(client: TestClient) -> None:
    assert client.get("/does-not-exist").status_code == 404
