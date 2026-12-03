"""The contract every agent role implements."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class AgentSpec:
    """A role the orchestrator can assign work to.

    ``tools`` references entries in :data:`tools.TOOL_REGISTRY`; ``max_steps`` bounds
    the agent loop so a role cannot run away on a single task.
    """

    name: str
    role: str
    description: str
    tools: tuple[str, ...]
    max_steps: int = 20
