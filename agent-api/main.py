"""Agent Swarm OS — orchestration API.

Step 2 scope: a running skeleton with health endpoints, the provider-priority router,
the agent roster, and in-memory task storage. No outbound model calls are made from
this service yet; provider keys are read from the environment only by later steps.
"""

from __future__ import annotations

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from agents import AGENT_ROSTER
from router import PROVIDER_CHAIN, ProviderRouter
from settings import get_settings
from tools import TOOL_REGISTRY

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger("agent_swarm.api")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    app.state.settings = settings
    app.state.provider_router = ProviderRouter(PROVIDER_CHAIN)
    logger.info(
        "agent-api %s starting (env=%s, providers=%s, agents=%d, tools=%d)",
        settings.version,
        settings.environment,
        ",".join(spec.provider for spec in PROVIDER_CHAIN),
        len(AGENT_ROSTER),
        len(TOOL_REGISTRY),
    )
    yield
    logger.info("agent-api %s stopped", settings.version)


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title="Agent Swarm OS API",
        version=settings.version,
        description="Orchestration API for the Agent Swarm OS multi-agent platform.",
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url=None,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["*"],
    )

    @app.get("/", tags=["meta"])
    async def root() -> dict[str, Any]:
        return {
            "service": settings.service_name,
            "version": settings.version,
            "docs": "/docs",
            "health": "/healthz",
        }

    @app.get("/healthz", tags=["meta"])
    async def healthz() -> dict[str, Any]:
        """Liveness probe: the process is up and the ASGI app answers."""
        return {
            "status": "ok",
            "service": settings.service_name,
            "version": settings.version,
            "environment": settings.environment,
        }

    @app.get("/readyz", tags=["meta"])
    async def readyz() -> dict[str, Any]:
        """Readiness probe: the router and roster needed to accept work are loaded."""
        router: ProviderRouter = app.state.provider_router
        ready = bool(router.providers) and bool(AGENT_ROSTER)
        return {
            "status": "ready" if ready else "degraded",
            "providers": [spec.provider for spec in router.providers],
            "agents": [spec.name for spec in AGENT_ROSTER],
        }

    return app


app = create_app()
