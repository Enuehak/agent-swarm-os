# agent-api (FastAPI)

Agent Swarm OS의 오케스트레이션 API입니다. 2단계에서는 다음까지 구현되어 있습니다.

- `GET /healthz` — liveness
- `GET /readyz` — 라우터 체인과 에이전트 로스터 로드 여부
- `router/` — Gemini → Groq → OpenRouter → Ollama 우선순위 + 공급자별 서킷브레이커
- `agents/` — 플래너·리서처·빌더·리뷰어·리포터 5개 역할 정의
- `tools/` — 에이전트가 호출할 수 있는 도구 레지스트리 (선언만)
- `memory/` — 작업 상태·체크포인트 저장소 (인메모리)

모델 호출, 작업 실행, 도구 구현은 다음 단계에서 붙습니다. 이 서비스는 아직 외부로
나가는 요청을 하지 않으며, API 키를 읽지도 않습니다.

## 로컬 실행

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
uvicorn main:app --reload --port 8000
```

확인:

```bash
curl -s localhost:8000/healthz
curl -s localhost:8000/readyz
```

## 검사

```bash
ruff check . && ruff format --check .
pytest
```

## 설정

환경 변수 접두사는 `ASOS_`입니다 (`.env`도 읽습니다). 값은 저장소에 커밋하지 않습니다.

| 변수 | 기본값 | 설명 |
| --- | --- | --- |
| `ASOS_ENVIRONMENT` | `local` | 배포 환경 이름 |
| `ASOS_ALLOWED_ORIGINS` | `["http://localhost:3000","http://localhost:8080"]` | CORS 허용 오리진 (JSON 배열) |
| `ASOS_REQUEST_TIMEOUT_SECONDS` | `30` | 공급자 호출 타임아웃 (다음 단계) |

공급자 키(`GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `OLLAMA_HOST`)는
3단계에서 GitHub Secrets 또는 OpenShift Secret으로만 주입합니다.
