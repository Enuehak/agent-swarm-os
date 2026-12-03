"""The contract every tool implements."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class ToolSpec:
    """A capability an agent may invoke.

    ``side_effect`` marks tools whose repeated execution is observable outside the
    system (publishing, sending, writing). Those calls must be idempotent or approved.
    ``sandboxed`` marks tools that only ever run inside ``sandbox-runner``.
    """

    name: str
    description: str
    side_effect: bool = False
    sandboxed: bool = False
