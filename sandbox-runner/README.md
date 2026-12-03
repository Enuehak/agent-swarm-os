# sandbox-runner

Agent Swarm OS의 코드 실행 경계입니다. 에이전트가 만든 코드는 절대 `agent-api` 프로세스
안에서 돌지 않고, 이 러너에서만 실행됩니다.

2단계 범위:

- 표준 라이브러리만 쓰는 비루트 HTTP 서버 (`python:3.12-slim`, UID 10001, `:8080`)
- `GET /healthz` — liveness (응답에 실제 `uid` 포함)
- `POST /run` — 자리만 확보. 지금은 의도적으로 `501 not_implemented`를 반환
- 컨테이너 `HEALTHCHECK` 포함

## 로컬 실행

```bash
python3 runner.py            # http://localhost:8080/healthz
python3 -m pytest tests      # 4개 테스트
```

## 컨테이너

```bash
docker build -t agent-swarm-runner .
docker run --rm -p 8080:8080 --read-only --tmpfs /tmp agent-swarm-runner
```

`--read-only`와 `--tmpfs /tmp`는 러너가 이미지에 쓰지 못하게 하는 최소한의 확인입니다.
쿠버네티스에서는 `securityContext.runAsNonRoot`, `readOnlyRootFilesystem`,
`allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`로 같은 경계를 겁니다.
