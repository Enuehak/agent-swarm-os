"""HTTP behaviour of the sandbox runner skeleton."""

from __future__ import annotations

import json
import threading
from collections.abc import Iterator
from http.client import HTTPConnection
from http.server import ThreadingHTTPServer

import pytest

from runner import RunnerHandler


@pytest.fixture(scope="module")
def server() -> Iterator[ThreadingHTTPServer]:
    httpd = ThreadingHTTPServer(("127.0.0.1", 0), RunnerHandler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    try:
        yield httpd
    finally:
        httpd.shutdown()
        httpd.server_close()
        thread.join(timeout=5)


def call(
    server: ThreadingHTTPServer, method: str, path: str, body: bytes | None = None
) -> tuple[int, dict[str, object]]:
    host, port = server.server_address[0], server.server_address[1]
    connection = HTTPConnection(host, port, timeout=5)
    try:
        connection.request(method, path, body=body)
        response = connection.getresponse()
        payload = json.loads(response.read().decode("utf-8"))
        return response.status, payload
    finally:
        connection.close()


def test_healthz_reports_service(server: ThreadingHTTPServer) -> None:
    status, body = call(server, "GET", "/healthz")

    assert status == 200
    assert body["status"] == "ok"
    assert body["service"] == "sandbox-runner"
    assert body["version"] == "0.1.0"


def test_root_lists_endpoints(server: ThreadingHTTPServer) -> None:
    status, body = call(server, "GET", "/")

    assert status == 200
    assert body["endpoints"] == ["/healthz", "POST /run"]


def test_unknown_path_is_404(server: ThreadingHTTPServer) -> None:
    status, body = call(server, "GET", "/execute")

    assert status == 404
    assert body["error"] == "not_found"


def test_run_is_reserved_but_not_implemented(server: ThreadingHTTPServer) -> None:
    status, body = call(server, "POST", "/run", body=b'{"task": "print(1)"}')

    assert status == 501
    assert body["status"] == "error"
    assert body["error"] == "not_implemented"
