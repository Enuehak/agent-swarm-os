"""In-memory task store behaviour."""

from __future__ import annotations

import pytest

from memory import InMemoryTaskStore


def test_create_and_read_task() -> None:
    store = InMemoryTaskStore()

    record = store.create("  리센느 12월 일정 정리  ")

    assert record.goal == "리센느 12월 일정 정리"
    assert store.require(record.task_id) is record
    assert store.get("missing") is None


def test_checkpoints_are_numbered_in_order() -> None:
    store = InMemoryTaskStore()
    record = store.create("보고서 작성")

    first = store.checkpoint(record.task_id, "plan", {"steps": 4})
    second = record.add_checkpoint("draft")

    assert (first.step, second.step) == (1, 2)
    assert record.checkpoints[0].payload == {"steps": 4}


def test_state_transition_is_persisted() -> None:
    store = InMemoryTaskStore()
    record = store.create("데이터 분석")

    store.set_state(record.task_id, "running")

    assert store.require(record.task_id).state == "running"


def test_empty_goal_is_rejected() -> None:
    store = InMemoryTaskStore()

    with pytest.raises(ValueError, match="goal"):
        store.create("   ")


def test_duplicate_task_id_is_rejected() -> None:
    store = InMemoryTaskStore()
    store.create("첫 작업", task_id="task-1")

    with pytest.raises(ValueError, match="already exists"):
        store.create("두 번째 작업", task_id="task-1")
