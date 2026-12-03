"""Agent role definitions."""

from __future__ import annotations

from .base import AgentSpec
from .roster import AGENT_ROSTER, get_agent

__all__ = ["AGENT_ROSTER", "AgentSpec", "get_agent"]
