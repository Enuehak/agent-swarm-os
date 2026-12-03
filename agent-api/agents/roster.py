"""The five roles the orchestrator dispatches to."""

from __future__ import annotations

from .base import AgentSpec

AGENT_ROSTER: tuple[AgentSpec, ...] = (
    AgentSpec(
        name="planner",
        role="Planner",
        description="Turns a goal into ordered, verifiable sub-tasks and assigns roles.",
        tools=("task_board",),
        max_steps=8,
    ),
    AgentSpec(
        name="researcher",
        role="Researcher",
        description="Collects public sources and returns cited, verifiable findings.",
        tools=("web_search", "browser", "file_io"),
        max_steps=25,
    ),
    AgentSpec(
        name="builder",
        role="Builder",
        description="Produces documents, code and data; runs everything in the sandbox.",
        tools=("code_runner", "file_io", "report_writer"),
        max_steps=30,
    ),
    AgentSpec(
        name="reviewer",
        role="Reviewer",
        description="Checks output against the request and returns failures for rework.",
        tools=("file_io",),
        max_steps=10,
    ),
    AgentSpec(
        name="reporter",
        role="Reporter",
        description="Delivers the result in the requester's language, with gaps stated.",
        tools=("file_io", "report_writer"),
        max_steps=10,
    ),
)

_ROSTER_BY_NAME = {spec.name: spec for spec in AGENT_ROSTER}


def get_agent(name: str) -> AgentSpec:
    """Return one role, raising ``KeyError`` for an unknown name."""
    return _ROSTER_BY_NAME[name]
