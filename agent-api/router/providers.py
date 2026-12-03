"""Free-tier provider chain, in approved priority order.

Verified against the 2026-12-04 survey (work/step0-multiagent-survey-2026-12-04.md).
Model identifiers live here only; no keys and no network calls.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class ProviderSpec:
    provider: str
    model: str
    priority: int
    env_key: str
    tool_calling: bool = True


PROVIDER_CHAIN: tuple[ProviderSpec, ...] = (
    ProviderSpec(
        provider="gemini",
        model="gemini-3.8-flash",
        priority=1,
        env_key="GEMINI_API_KEY",
    ),
    ProviderSpec(
        provider="groq",
        model="openai/gpt-oss-120b",
        priority=2,
        env_key="GROQ_API_KEY",
    ),
    ProviderSpec(
        provider="openrouter",
        model="deepseek/deepseek-chat-v3-0324:free",
        priority=3,
        env_key="OPENROUTER_API_KEY",
    ),
    ProviderSpec(
        provider="ollama",
        model="qwen2.5:7b-instruct",
        priority=4,
        env_key="OLLAMA_HOST",
        tool_calling=False,
    ),
)
