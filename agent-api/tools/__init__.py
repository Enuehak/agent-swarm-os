"""Tool registry — what an agent is allowed to call."""

from __future__ import annotations

from .base import ToolSpec
from .registry import TOOL_REGISTRY, get_tool

__all__ = ["TOOL_REGISTRY", "ToolSpec", "get_tool"]
