# Agent Swarm OS

[![CI](https://github.com/Enuehak/agent-swarm-os/actions/workflows/ci.yml/badge.svg)](https://github.com/Enuehak/agent-swarm-os/actions/workflows/ci.yml)

목표 하나를 입력하면 전문 에이전트 팀이 **계획 → 조사 → 실행 → 검수 → 전달**까지 끝내는
멀티에이전트 플랫폼입니다. 유료 도구 없이 무료 티어와 오픈소스만으로 운영하는 것을 전제로
설계했습니다.

> **현재 상태 — 2단계(뼈대 · CI) 완료**
> 세 서비스가 뜨고, 헬스체크로 서로의 상태를 확인하며, 모든 변경이 CI(린트·타입·테스트·의존성
> 감사·비밀값 스캔)를 통과합니다. 모델 호출과 실제 작업 실행, 배포는 다음 단계입니다.
> 단계별 계획은 [docs/architecture.md](docs/architecture.md)를 보세요.

![랜딩 화면](docs/landing.jpg)

## 구성

```mermaid
flowchart LR
    U([사용자]) -->|목표 입력| F["frontend<br/>Next.js static export<br/>nginx :8080"]
    F -->|REST /healthz| A["agent-api<br/>FastAPI :8000"]
    A --> R["router/<br/>Gemini → Groq → OpenRouter → Ollama"]
    A --> G["agents/<br/>planner · researcher · builder · reviewer · reporter"]
    A --> T["tools/<br/>search · browser · code · files · report"]
    A --> M["memory/<br/>task state · checkpoints"]
    A -->|격리 실행| S["sandbox-runner<br/>비루트 UID 10001 · :8080"]
```

- **frontend** — 정적 export만 배포합니다. 운영에 Node.js 런타임이 없고, 모든 페이지는
  미리 렌더링됩니다.
- **agent-api** — 작업 상태와 공급자 라우팅만 담당합니다. 모델 키는 이 서비스의 환경 변수로만
  들어갑니다.
- **sandbox-runner** — 에이전트가 만든 코드는 여기서만 실행됩니다. 이미지 안에서 비루트
  사용자로 돌고, 읽기 전용 루트 파일시스템을 전제로 합니다.
- **router** — Gemini 무료 티어를 1순위로, 연속 3회 실패하면 서킷브레이커가 열려 다음
  공급자로 넘어갑니다.

## 저장소 구조

```
.
├── frontend/            Next.js 16 · TypeScript · Tailwind 4 · shadcn/ui 스타일 컴포넌트
│   ├── app/             랜딩(/) · 상태(/health)
│   ├── components/      헬스 패널, 헤더/푸터, UI 프리미티브
│   ├── nginx.conf       비루트 nginx, :8080
│   └── Dockerfile       node 빌드 → nginx-unprivileged
├── agent-api/           FastAPI · ruff · pytest
│   ├── main.py          /healthz · /readyz · /
│   ├── router/          공급자 체인 + 서킷브레이커
│   ├── agents/          5개 역할 정의
│   ├── tools/           도구 레지스트리 (선언)
│   └── memory/          인메모리 작업 저장소
├── sandbox-runner/      표준 라이브러리 HTTP 러너 · 비루트 컨테이너
├── k8s/                 매니페스트 자리 (4단계에서 채움)
├── evals/               평가 케이스 형식과 예시
└── .github/workflows/   ci.yml — 5개 잡
```

## 로컬 실행

필요한 것: Node.js 22+, Python 3.12+, (선택) Docker.

```bash
# 1) agent-api
cd agent-api
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
uvicorn main:app --reload --port 8000
# → http://localhost:8000/healthz

# 2) sandbox-runner (다른 터미널)
cd sandbox-runner
PORT=8081 python3 runner.py
# → http://localhost:8081/healthz

# 3) frontend (또 다른 터미널)
cd frontend
npm ci
npm run dev
# → http://localhost:3000
```

프런트엔드는 빌드 시점에 API 주소를 번들로 넣습니다. 기본값은
`http://localhost:8000`과 `http://localhost:8081`이고, `.env.local`로 바꿀 수 있습니다.

```bash
# 검사 (CI와 같은 순서)
cd frontend && npm run lint && npm run typecheck && npm run build
cd agent-api && ruff check . && ruff format --check . && pytest
cd sandbox-runner && ruff check . && ruff format --check . && pytest
```

## 화면

상태 페이지는 브라우저에서 각 서비스의 `/healthz`를 직접 호출합니다. 아래는 API를 띄우지 않은
상태라 "연결 없음"으로 표시된 화면입니다.

![상태 페이지](docs/health.jpg)

## CI

`.github/workflows/ci.yml` — 저장소 권한은 기본적으로 `contents: read`만 줍니다.

| 잡 | 하는 일 |
| --- | --- |
| `frontend` | `npm ci` → ESLint → `tsc --noEmit` → `next build` (정적 export) |
| `backend` | `ruff check` · `ruff format --check` · `pytest` (21개 테스트) |
| `sandbox-runner` | `ruff check` · `ruff format --check` · `pytest` (4개 테스트) |
| `dependency-audit` | `pip-audit` (에이전트 API) · `npm audit --audit-level=high --omit=dev` |
| `secret-scan` | `gitleaks` (전체 커밋 이력) |

액션은 커밋 SHA로 고정했습니다: `actions/checkout` v4.3.0, `actions/setup-node` v4.4.0,
`actions/setup-python` v5.6.0, `gitleaks/gitleaks-action` v2.3.9. 통과를 위해 검사를
느슨하게 하거나 테스트를 건너뛰지 않습니다.

## 무료 티어 한도 (2026-12-04 확인)

공식 문서와 API로 확인한 값입니다. 출처는 각 행에 적었습니다.

| 서비스 | 확인된 무료 한도 | 이 저장소에서의 용도 |
| --- | --- | --- |
| **Google Gemini API** | flash 계열 입출력 무료, 프로젝트별 RPM/RPD (AI Studio에서 확인, RPD는 태평양 자정 리셋) | 1순위 LLM ([가격](https://ai.google.dev/gemini-api/docs/pricing), [한도](https://ai.google.dev/gemini-api/docs/rate-limits)) |
| **Groq** | `openai/gpt-oss-120b`·`qwen/qwen3.8-27b` 기준 30 RPM / 1,000 RPD / 8K TPM / 200K TPD. 2026-12-14부터 모델당 10 RPM / 100 RPD로 축소 | 2순위 폴백 ([한도](https://console.groq.com/docs/rate-limits)) |
| **OpenRouter `:free`** | 20 RPM / 50 RPD (누적 $10 충전 시 1,000 RPD) | 3순위 폴백 ([한도](https://openrouter.ai/docs/api-reference/limits)) |
| **Hugging Face Spaces** | cpu-basic 2 vCPU · 16GB RAM · 50GB 비영속 디스크, 48시간 무활동 시 슬립. **Gradio·Docker Space 신규 생성은 유료 플랜 필요** | 보유 8대(128GB) 워커 유지 ([개요](https://huggingface.co/docs/hub/spaces-overview)) |
| **GitHub Actions** | public 저장소 무제한, private 2,000분/월 | CI ([가격](https://github.com/pricing)) |
| **YouTube Data API v3** | 10,000 units/일, `search.list` 별도 100회/일 | Muze Agent — RSS 우선, API는 보류 ([쿼터](https://developers.google.com/youtube/v3/determine_quota_cost)) |
| **Red Hat Developer Sandbox** | 실측 `limits` 30 CPU·30Gi, `requests` 3 CPU·30Gi, PVC 80Gi | 4단계 배포 대상 ([Sandbox](https://developers.redhat.com/developer-sandbox)) |
| **Oracle Always Free** | Ampere A1 12GB + AMD 마이크로 2대(각 1GB). 현재 A1은 `Out of capacity` | 14GB 확보 시 워커 후보 ([Always Free](https://www.oracle.com/cloud/free/)) |
| **Modal** | Starter 월 $30 크레딧 (≈234 GB-시간) | 버스트 전용 ([가격](https://modal.com/pricing)) |
| **Kaggle Notebooks** | 30GB RAM, 1세션 12시간 | 배치 분석 ([문서](https://www.kaggle.com/docs/notebooks)) |
| **GitHub Codespaces** | 120 core-hours/월, 15GB-month | 빌드·디버깅 버스트 ([문서](https://docs.github.com/billing/managing-billing-for-your-products/about-billing-for-github-codespaces)) |

### 분산 메모리 원장

| 구분 | 합계 | 구성 |
| --- | ---: | --- |
| **상시(24/7)** | **163GB** | HF Docker Space 8대 128GB + Red Hat Sandbox 30Gi + GCP `free-bot-vm` 1GB + IBM LinuxONE 4GB |
| **버스트(세션형)** | +76GB | Kaggle 30GB + Codespaces 8~16GB + Modal 최대 30GB |
| **풀 상한** | **237~253GB** | 상시 + 버스트 (동시 상주 값이 아님) |
| 참고: 만료되는 체험 크레딧 | +56GB | Vultr 32GB(2026-12-13 만료) + Oracle 트라이얼 24GB(12-26경) → 포함 시 293~309GB |

상시 수치는 HF Space를 **삭제하지 않는 것**을 전제로 합니다(무료 계정은 Docker Space를 새로
만들 수 없음). Red Hat은 쿼터 상한 30Gi이며, 14~24Gi 배포 후 OOM 실측으로 확정합니다.
Colab·Cloud Shell·SageMaker Studio Lab은 약관 또는 가입 종료로 워커에서 제외했습니다.

## 설계 결정

1. **LLM 1순위는 Gemini 무료 티어.** Hugging Face Inference Providers는 무료 계정 월 크레딧이
   없어 402가 나므로 후보에서 뺐습니다.
2. **라우터는 공급자 단위로 실패를 격리.** 연속 3회 실패 → 5분 서킷 오픈 → 다음 공급자.
   전환 사유는 타임라인에 남깁니다(3단계).
3. **실행은 별도 프로세스·별도 컨테이너.** `agent-api`는 코드를 실행하지 않습니다.
4. **정적 프런트엔드.** 콘솔은 읽기 전용 화면이므로 Node 런타임을 배포하지 않습니다.
5. **비밀값은 저장소에 없음.** 키는 GitHub Secrets / OpenShift Secret으로만 주입하고,
   `gitleaks`가 모든 커밋을 검사합니다.

## 로드맵

| 단계 | 내용 | 상태 |
| --- | --- | --- |
| 0 | 무료 한도·쿼터·소스 조사 | 완료 |
| 1 | 설계 승인 | 완료 |
| 2 | **뼈대 · CI** (이 저장소의 현재 상태) | 완료 |
| 3 | 라우터 실연결 · 에이전트 루프 · 도구 실행 | 예정 |
| 4 | OpenShift 배포 (프로브·PDB·쿼터) | 예정 |
| 5 | evals 하네스 · 품질 게이트 | 예정 |
| 6 | Muze Agent (Mnet Plus 공식 · YouTube RSS · Google News RSS) | 예정 |

## 보안

- 저장소에 `.env`·키·토큰을 커밋하지 않습니다. 예시 파일만 추적합니다.
- 워크플로 권한은 `contents: read`(비밀값 스캔 잡만 `pull-requests: read` 추가)로 제한합니다.
- 서드파티 액션은 SHA로 고정합니다.
- `sandbox-runner`는 비루트(UID 10001), 읽기 전용 루트 파일시스템, 모든 capability 제거를
  전제로 설계했습니다.
- 취약점이 발견되면 검사를 끄지 않고 의존성을 올리거나 코드를 고칩니다.
