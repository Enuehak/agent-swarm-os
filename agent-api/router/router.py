"""Provider selection with per-provider circuit breakers."""

from __future__ import annotations

import time
from collections.abc import Callable, Iterable

from .circuit import CircuitBreaker
from .providers import ProviderSpec


class ProviderRouter:
    """Picks the first healthy provider in priority order.

    The router holds no credentials and performs no I/O. Later steps call
    :meth:`select`, then report the outcome with :meth:`record_success` or
    :meth:`record_failure` so the chain can fail over.
    """

    def __init__(
        self,
        providers: Iterable[ProviderSpec],
        *,
        failure_threshold: int = 3,
        cooldown_seconds: float = 300.0,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        ordered = tuple(sorted(providers, key=lambda spec: spec.priority))
        names = [spec.provider for spec in ordered]
        if len(names) != len(set(names)):
            raise ValueError("duplicate provider in chain")

        self._providers = ordered
        self._clock = clock
        self._breakers = {
            spec.provider: CircuitBreaker(
                failure_threshold=failure_threshold,
                cooldown_seconds=cooldown_seconds,
            )
            for spec in ordered
        }

    @property
    def providers(self) -> tuple[ProviderSpec, ...]:
        return self._providers

    def breaker(self, provider: str) -> CircuitBreaker:
        return self._breakers[provider]

    def available(self) -> list[ProviderSpec]:
        now = self._clock()
        return [spec for spec in self._providers if not self._breakers[spec.provider].is_open(now)]

    def select(self) -> ProviderSpec | None:
        candidates = self.available()
        return candidates[0] if candidates else None

    def record_success(self, provider: str) -> None:
        self._breakers[provider].record_success()

    def record_failure(self, provider: str) -> None:
        self._breakers[provider].record_failure(self._clock())
