# 아키텍처

- 최종 수정: 2026-12-04 · 2단계(뼈대 · CI) 기준
- 이 문서는 **지금 구현된 것**과 **다음 단계에서 붙을 것**을 구분해서 적습니다.

## 1. 한눈에

```mermaid
flowchart TB
    subgraph Client["브라우저"]
        UI["frontend — Next.js 정적 export<br/>랜딩 · 상태 페이지"]
    end

    subgraph Control["제어면"]
        API["agent-api — FastAPI<br/>/healthz · /readyz · (3단계) /tasks"]
        ROUTER["router/<br/>공급자 우선순위 + 서킷브레이커"]
        AGENTS["agents/<br/>planner · researcher · builder · reviewer · reporter"]
        TOOLS["tools/<br/>search · browser · code_runner · file_io · report_writer"]
        MEM["memory/<br/>task · checkpoint"]
    end

    subgraph Data["실행면"]
        RUNNER["sandbox-runner<br/>비루트 UID 10001 · :8080"]
    end

    subgraph Providers["무료 LLM"]
        GEM["Gemini 무료 티어 (1순위)"]
        GROQ["Groq (2순위)"]
        OR["OpenRouter :free (3순위)"]
        OLL["Ollama (비상, 0 레플리카)"]
    end

    UI -->|REST| API
    API --> ROUTER
    API --> AGENTS
    AGENTS --> TOOLS
    API --> MEM
    TOOLS -->|격리 실행 요청| RUNNER
    ROUTER --> GEM
    ROUTER -.-> GROQ
    ROUTER -.-> OR
    ROUTER -.-> OLL
```

## 2. 서비스별 책임

### frontend

- `output: "export"` 정적 빌드. 산출물 `out/`을 `nginxinc/nginx-unprivileged`(UID 101, `:8080`)가
  서빙합니다. 운영 환경에 Node.js 런타임이 없습니다.
- 랜딩(`/`)은 제품 설명과 파이프라인, 역할, 아키텍처, 상태를 보여 줍니다.
- 상태 페이지(`/health`)와 랜딩의 헬스 패널은 브라우저에서 직접 각 서비스의 `/healthz`를
  호출합니다. 실패하면 "연결 안 됨"으로 표시하고, 값을 추측해 채우지 않습니다.
- API 주소는 빌드 시점에 `NEXT_PUBLIC_AGENT_API_URL`·`NEXT_PUBLIC_SANDBOX_RUNNER_URL`로
  주입됩니다. `NEXT_PUBLIC_*`은 번들에 그대로 들어가므로 **비밀값을 넣지 않습니다**.

### agent-api

| 경로 | 의미 |
| --- | --- |
| `GET /healthz` | 프로세스가 살아 있고 ASGI 앱이 응답함 (liveness) |
| `GET /readyz` | 라우터 체인과 에이전트 로스터가 로드됨 (readiness) |
| `GET /docs` | OpenAPI 문서 |

- `router/` — `PROVIDER_CHAIN`은 Gemini(`gemini-3.8-flash`) → Groq(`openai/gpt-oss-120b`) →
  OpenRouter(`deepseek/deepseek-chat-v3-0324:free`) → Ollama 순입니다. 공급자마다
  `CircuitBreaker`(연속 3회 실패 → 300초 차단 → 성공 시 해제)를 둡니다. 2단계에서는 **선택
  로직만** 있고 실제 HTTP 호출은 없습니다.
- `agents/` — 역할마다 허용 도구와 `max_steps`를 고정합니다. 도구 이름이 `tools/`에 없으면
  테스트가 실패합니다.
- `tools/` — `side_effect`(외부에 관찰 가능한 변경)와 `sandboxed`(러너에서만 실행)를 표시합니다.
  부작용 도구는 재시도 대신 사용자 승인 큐로 보내는 것이 원칙입니다(3단계).
- `memory/` — `InMemoryTaskStore`가 작업과 체크포인트를 보관합니다. 3단계에서 같은 메서드로
  Postgres 구현으로 교체합니다.

### sandbox-runner

- 표준 라이브러리만 사용하는 HTTP 서버. `GET /healthz`는 실제 `uid`를 응답에 넣어 비루트로
  떠 있는지 확인할 수 있게 합니다.
- `POST /run`은 501을 반환합니다. 자리만 확보했고, 실행 샌드박스(격리·타임아웃·자원 제한)는
  3단계에서 구현합니다.
- 컨테이너: `python:3.12-slim`, UID/GID 10001, `HEALTHCHECK`, `EXPOSE 8080`.
- 쿠버네티스에서는 `runAsNonRoot`, `readOnlyRootFilesystem`, `allowPrivilegeEscalation: false`,
  `capabilities.drop: ["ALL"]`을 전제로 합니다.

## 3. 요청 생명주기 (3단계 목표)

1. `POST /tasks` — 목표를 받고 `memory`에 `queued`로 저장합니다.
2. 플래너가 목표를 검증 가능한 하위 작업으로 분해합니다. 모호하면 **실행 전에** 질문합니다.
3. 오케스트레이터가 하위 작업을 역할에 배정합니다. 병렬 실행 가능한 것은 동시에 돌립니다.
4. 각 단계는 체크포인트를 남깁니다. 실패한 단계만 재시도하고, `idempotency_key`로 중복
   부작용(메일·결제·게시)을 막습니다.
5. 리뷰어가 요구사항과 대조합니다. 통과 못 하면 해당 단계만 재배정합니다.
6. 리포터가 결과를 정리하고, 못 한 일을 함께 적습니다. `GET /tasks/{id}`로 조회합니다.

## 4. 실패 처리

| 상황 | 지금 (2단계) | 다음 단계 |
| --- | --- | --- |
| 공급자 429/5xx | 서킷브레이커 상태만 관리 | 3회 연속 실패 시 다음 공급자로 자동 전환, 사유 기록 |
| 러너 무응답 | 없음 | 타임아웃 후 작업을 `partial`로 커밋하고 재배정 |
| 파드 재시작 | 없음 | `startupProbe` 60초, `readinessProbe` 10초, `livenessProbe` 20초·3회 |
| 배포 중 중단 | 없음 | `maxUnavailable: 0`, `PodDisruptionBudget minAvailable: 1` |
| 쿼터 초과 | 없음 | 워치독이 `oc get quota` 85%에서 알림 |

## 5. 자원 계획

- **상시 163GB**: HF Docker Space 8대(16GB×8=128GB, 48시간 무활동 슬립 방지를 위해 30분 핑)
  \+ Red Hat Sandbox 30Gi + GCP `free-bot-vm` 1GB + IBM LinuxONE 4GB.
- **버스트 76GB**: Kaggle 30GB, Codespaces 8~16GB, Modal 최대 30GB — 동시 상주가 아닙니다.
- **풀 상한 237~253GB**. 체험 크레딧(Vultr 32GB는 2026-12-13 만료, Oracle 트라이얼은 12-26경)을
  포함하면 293~309GB지만, 만료 후 상한으로 돌아옵니다.
- Red Hat 샌드박스 실측: `limits` 30 CPU·30Gi, `requests` 3 CPU·30Gi, PVC 80Gi.
  `agent-api` 1Gi, `sandbox-runner` 2Gi, `ollama` 8Gi(0 레플리카) 배분은 이 안에 들어갑니다.

## 6. 저장소·비밀값

- 저장소: `Enuehak/agent-swarm-os` (public). public이므로 GitHub Actions가 무료·무제한입니다.
- 비밀값은 3단계부터 GitHub Secrets(`GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`,
  `OPENSHIFT_SERVER`, `OPENSHIFT_TOKEN`)와 OpenShift Secret으로만 주입합니다.
- `gitleaks`가 push·PR마다 전체 이력을 검사합니다. 예외를 추가할 때는 사유를 커밋에 남깁니다.

## 7. 2단계에서 의도적으로 하지 않은 것

- 모델 API 호출, 작업 실행, 도구 구현 (3단계)
- OpenShift 배포와 매니페스트 적용 (4단계, `enuehak-dev`는 다른 작업이 사용 중)
- 인증·사용자 계정 (5단계 이후)
- 평가 하네스 실행 (5단계)
