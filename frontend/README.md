# 프런트엔드 (Next.js 정적 콘솔)

Agent Swarm OS의 웹 표면입니다. `next build`가 정적 파일을 만들고(`output: "export"`),
운영에서는 비루트 nginx(UID 101, `:8080`)가 그대로 서빙합니다. Node.js 런타임은 필요 없습니다.

## 로컬 실행

```bash
npm ci
npm run dev        # http://localhost:3000
```

API 주소를 바꾸려면 `.env.local`에 다음을 둡니다. 값은 빌드 시점에 번들로 들어갑니다.

```bash
NEXT_PUBLIC_AGENT_API_URL=http://localhost:8000
NEXT_PUBLIC_SANDBOX_RUNNER_URL=http://localhost:8081
```

## 검사

```bash
npm run lint       # ESLint (Next.js core-web-vitals + TypeScript)
npm run typecheck  # tsc --noEmit
npm run build      # 정적 export → out/
```

## 디렉터리

| 경로 | 역할 |
| --- | --- |
| `app/page.tsx` | 랜딩 — 파이프라인, 에이전트 역할, 아키텍처, 상태 |
| `app/health/page.tsx` | 헬스체크 페이지 |
| `components/health-panel.tsx` | 각 서비스 `/healthz`를 브라우저에서 직접 호출 |
| `components/ui/*` | shadcn/ui 스타일의 최소 컴포넌트 (button·card·badge) |
| `nginx.conf` | `nginxinc/nginx-unprivileged`용 `:8080` 서버 블록 |

## 컨테이너

```bash
docker build -t agent-swarm-frontend .
docker run --rm -p 8080:8080 agent-swarm-frontend
```
