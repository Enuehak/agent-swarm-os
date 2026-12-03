"""Provider priority and circuit-breaker behaviour."""

from __future__ import annotations

import pytest

from router import PROVIDER_CHAIN, ProviderRouter, ProviderSpec


def build_router(
    *, failure_threshold: int = 3, cooldown_seconds: float = 300.0
) -> tuple[ProviderRouter, list[float]]:
    clock = [0.0]
    router = ProviderRouter(
        PROVIDER_CHAIN,
        failure_threshold=failure_threshold,
        cooldown_seconds=cooldown_seconds,
        clock=lambda: clock[0],
    )
    return router, clock


def test_chain_starts_with_gemini_then_groq() -> None:
    assert [spec.provider for spec in PROVIDER_CHAIN][:3] == ["gemini", "groq", "openrouter"]


def test_select_returns_highest_priority_provider() -> None:
    router, _ = build_router()

    selected = router.select()

    assert selected is not None
    assert selected.provider == "gemini"
    assert selected.model == "gemini-3.8-flash"


def test_three_failures_open_the_circuit_and_fail_over() -> None:
    router, _ = build_router()

    for _ in range(2):
        router.record_failure("gemini")
    assert router.select().provider == "gemini"  # type: ignore[union-attr]

    router.record_failure("gemini")
    selected = router.select()

    assert selected is not None
    assert selected.provider == "groq"
    assert router.breaker("gemini").is_open(now=0.0)


def test_success_closes_the_circuit() -> None:
    router, _ = build_router()
    for _ in range(3):
        router.record_failure("gemini")

    router.record_success("gemini")

    assert router.select().provider == "gemini"  # type: ignore[union-attr]


def test_circuit_closes_after_cooldown() -> None:
    router, clock = build_router(cooldown_seconds=60.0)
    for _ in range(3):
        router.record_failure("gemini")

    clock[0] = 59.0
    assert router.select().provider == "groq"  # type: ignore[union-attr]

    clock[0] = 60.0
    assert router.select().provider == "gemini"  # type: ignore[union-attr]


def test_all_providers_open_returns_none() -> None:
    router, _ = build_router()

    for spec in PROVIDER_CHAIN:
        for _ in range(3):
            router.record_failure(spec.provider)

    assert router.available() == []
    assert router.select() is None


def test_duplicate_provider_names_are_rejected() -> None:
    duplicate = (
        ProviderSpec("gemini", "gemini-3.8-flash", 1, "GEMINI_API_KEY"),
        ProviderSpec("gemini", "gemini-3.5-flash-lite", 2, "GEMINI_API_KEY"),
    )

    with pytest.raises(ValueError, match="duplicate provider"):
        ProviderRouter(duplicate)
