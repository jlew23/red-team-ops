"""API integration tests (FastAPI TestClient)."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_ROOT = Path(__file__).resolve().parents[1] / "backend"
sys.path.insert(0, str(BACKEND_ROOT))

from app.main import app  # noqa: E402


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def test_health_ok(client: TestClient) -> None:
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_list_agents_returns_camel_case_payload(client: TestClient) -> None:
    r = client.get("/api/agents")
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 1
    assert "systemPrompt" in data[0]
    assert "privilegeEscalation" in data[0]["skills"]


def test_create_agent_success_and_list_grows(client: TestClient) -> None:
    before = client.get("/api/agents").json()
    body = {
        "name": "Test Unit",
        "codename": "TUNIT",
        "role": "Recon",
        "avatar": "🤖",
        "skills": {
            "reconnaissance": 3,
            "exploitation": 1,
            "privilegeEscalation": 1,
            "lateralMovement": 1,
            "persistence": 1,
            "reporting": 2,
        },
        "tools": ["nmap"],
        "behavior": {"style": "stealthy", "autonomy": True, "aggressiveness": 2},
        "systemPrompt": "Test prompt",
        "constraints": ["stay in scope"],
    }
    r = client.post("/api/agents", json=body)
    assert r.status_code == 200
    created = r.json()
    assert created["codename"] == "TUNIT"
    assert created["status"] == "idle"
    after = client.get("/api/agents").json()
    assert len(after) == len(before) + 1


def test_attack_steps_include_from_key(client: TestClient) -> None:
    r = client.get("/api/attack-steps")
    assert r.status_code == 200
    step = r.json()[0]
    assert "from" in step
    assert step["from"] == "attacker"


def test_create_agent_rejects_invalid_role(client: TestClient) -> None:
    body = {
        "name": "Bad",
        "codename": "BAD",
        "role": "InvalidRole",
        "avatar": "x",
        "skills": {
            "reconnaissance": 1,
            "exploitation": 1,
            "privilegeEscalation": 1,
            "lateralMovement": 1,
            "persistence": 1,
            "reporting": 1,
        },
        "tools": [],
        "behavior": {"style": "stealthy", "autonomy": True, "aggressiveness": 1},
        "systemPrompt": "p",
        "constraints": [],
    }
    r = client.post("/api/agents", json=body)
    assert r.status_code == 422
