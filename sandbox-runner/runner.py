"""sandbox-runner — isolated code execution endpoint (Step 2 skeleton).

Runs as a non-root user (UID 10001) on port 8080 and exposes only a liveness probe.
Execution itself is not implemented yet: ``POST /run`` answers 501 on purpose so that
callers can be wired up before the sandbox exists.

Deliberately dependency-free: the runner image must not carry a package manager or
model SDKs, so this file uses only the Python standard library.
"""

from __future__ import annotations

import json
import logging
import os
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

SERVICE_NAME = "sandbox-runner"
VERSION = "0.1.0"
PORT = int(os.environ.get("PORT", "8080"))

logger = logging.getLogger(SERVICE_NAME)


def health_payload() -> dict[str, Any]:
    """Shape of ``GET /healthz``. Tests and uptime checks rely on these keys."""
    return {
        "status": "ok",
        "service": SERVICE_NAME,
        "version": VERSION,
        "uid": os.getuid(),
    }


class RunnerHandler(BaseHTTPRequestHandler):
    server_version = "AgentSwarmSandbox/0.1"
    sys_version = ""
    protocol_version = "HTTP/1.1"

    def _send_json(self, status: HTTPStatus, payload: dict[str, Any]) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _path(self) -> str:
        return self.path.split("?", 1)[0]

    def do_GET(self) -> None:
        path = self._path()
        if path in ("/healthz", "/healthz/"):
            self._send_json(HTTPStatus.OK, health_payload())
            return
        if path == "/":
            self._send_json(
                HTTPStatus.OK,
                {
                    "service": SERVICE_NAME,
                    "version": VERSION,
                    "endpoints": ["/healthz", "POST /run"],
                },
            )
            return
        self._send_json(HTTPStatus.NOT_FOUND, {"status": "error", "error": "not_found"})

    def do_POST(self) -> None:
        if self._path().rstrip("/") == "/run":
            self._send_json(
                HTTPStatus.NOT_IMPLEMENTED,
                {
                    "status": "error",
                    "error": "not_implemented",
                    "detail": "Execution lands in a later step; this endpoint is reserved.",
                },
            )
            return
        self._send_json(HTTPStatus.NOT_FOUND, {"status": "error", "error": "not_found"})

    def log_message(self, format: str, *args: Any) -> None:
        logger.info("%s %s", self.address_string(), format % args)


def create_server(host: str = "0.0.0.0", port: int = PORT) -> ThreadingHTTPServer:
    return ThreadingHTTPServer((host, port), RunnerHandler)


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    server = create_server()
    logger.info("%s %s listening on :%d (uid=%d)", SERVICE_NAME, VERSION, PORT, os.getuid())
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        logger.info("shutting down")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
