"""Per-provider circuit breaker.

Three consecutive failures open the circuit for a cooldown window; a single success
closes it again. Kept dependency-free and clock-injectable so it is unit-testable.
"""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(slots=True)
class CircuitBreaker:
    failure_threshold: int = 3
    cooldown_seconds: float = 300.0
    failures: int = 0
    opened_at: float | None = field(default=None)

    def is_open(self, now: float) -> bool:
        if self.opened_at is None:
            return False
        if now - self.opened_at >= self.cooldown_seconds:
            # Cooldown elapsed: allow a single trial request through.
            self.opened_at = None
            self.failures = 0
            return False
        return True

    def record_success(self) -> None:
        self.failures = 0
        self.opened_at = None

    def record_failure(self, now: float) -> None:
        self.failures += 1
        if self.failures >= self.failure_threshold:
            self.opened_at = now
