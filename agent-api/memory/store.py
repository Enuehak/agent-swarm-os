"""In-memory task store.

Step 2 keeps task state in the process so the API has something real to test against.
A later step swaps this for a Postgres-backed store behind the same methods; callers
only use :class:`InMemoryTaskStore`'s public API.
"""

from __future__ import annotations

import time
import uuid
from dataclasses import dataclass, field
from typing import Any


@dataclass(slots=True)
class Checkpoint:
    step: int
    label: str
    payload: dict[str, Any]
    created_at: float


@dataclass(slots=True)
class TaskRecord:
    task_id: str
    goal: str
    state: str = "queued"
    checkpoints: list[Checkpoint] = field(default_factory=list)

    def add_checkpoint(self, label: str, payload: dict[str, Any] | None = None) -> Checkpoint:
        checkpoint = Checkpoint(
            step=len(self.checkpoints) + 1,
            label=label,
            payload=dict(payload or {}),
            created_at=time.time(),
        )
        self.checkpoints.append(checkpoint)
        return checkpoint


class InMemoryTaskStore:
    def __init__(self) -> None:
        self._tasks: dict[str, TaskRecord] = {}

    def create(self, goal: str, *, task_id: str | None = None) -> TaskRecord:
        if not goal.strip():
            raise ValueError("goal must not be empty")
        identifier = task_id or uuid.uuid4().hex[:12]
        if identifier in self._tasks:
            raise ValueError(f"task {identifier} already exists")
        record = TaskRecord(task_id=identifier, goal=goal.strip())
        self._tasks[identifier] = record
        return record

    def get(self, task_id: str) -> TaskRecord | None:
        return self._tasks.get(task_id)

    def require(self, task_id: str) -> TaskRecord:
        record = self.get(task_id)
        if record is None:
            raise KeyError(task_id)
        return record

    def checkpoint(
        self, task_id: str, label: str, payload: dict[str, Any] | None = None
    ) -> Checkpoint:
        return self.require(task_id).add_checkpoint(label, payload)

    def set_state(self, task_id: str, state: str) -> TaskRecord:
        record = self.require(task_id)
        record.state = state
        return record

    def __len__(self) -> int:
        return len(self._tasks)
