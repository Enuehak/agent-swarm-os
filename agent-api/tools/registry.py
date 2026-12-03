"""Tools available in the Step 2 skeleton (declared, not yet implemented)."""

from __future__ import annotations

from .base import ToolSpec

TOOL_REGISTRY: tuple[ToolSpec, ...] = (
    ToolSpec("web_search", "Search the public web and return cited results."),
    ToolSpec("browser", "Drive a real browser to read and fill pages.", side_effect=True),
    ToolSpec(
        "code_runner",
        "Run code inside the isolated sandbox-runner.",
        side_effect=True,
        sandboxed=True,
    ),
    ToolSpec("file_io", "Read and write task workspace files.", side_effect=True),
    ToolSpec("report_writer", "Render a report to Markdown, PDF or a static page."),
    ToolSpec("task_board", "Create and update sub-tasks on the task board."),
)

_REGISTRY_BY_NAME = {spec.name: spec for spec in TOOL_REGISTRY}


def get_tool(name: str) -> ToolSpec:
    """Return one tool, raising ``KeyError`` for an unknown name."""
    return _REGISTRY_BY_NAME[name]
