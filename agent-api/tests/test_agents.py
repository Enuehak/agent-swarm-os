"""Agent roster integrity."""

from __future__ import annotations

import pytest

from agents import AGENT_ROSTER, get_agent
from tools import TOOL_REGISTRY


def test_roster_covers_the_five_approved_roles() -> None:
    assert [spec.name for spec in AGENT_ROSTER] == [
        "planner",
        "researcher",
        "builder",
        "reviewer",
        "reporter",
    ]


def test_every_agent_tool_exists_in_the_tool_registry() -> None:
    registered = {tool.name for tool in TOOL_REGISTRY}

    for agent in AGENT_ROSTER:
        missing = set(agent.tools) - registered
        assert not missing, f"{agent.name} references unregistered tools: {missing}"


def test_agent_step_budget_is_positive() -> None:
    assert all(agent.max_steps > 0 for agent in AGENT_ROSTER)


def test_get_agent_returns_the_requested_role() -> None:
    assert get_agent("builder").role == "Builder"


def test_get_agent_rejects_unknown_role() -> None:
    with pytest.raises(KeyError):
        get_agent("tycoon")
