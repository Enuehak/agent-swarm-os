import Link from "next/link";

import { HealthPanel } from "@/components/health-panel";
import { ArrowRight, CheckIcon, GithubMark } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const STATS = [
  { value: "5", unit: "개 역할", label: "계획부터 전달까지 전담 에이전트" },
  { value: "4", unit: "단 폴백", label: "Gemini → Groq → OpenRouter → Ollama" },
  { value: "163", unit: "GB", label: "무료 티어 상시 메모리 풀" },
  { value: "0", unit: "원", label: "인프라·모델 비용" },
];

const PIPELINE = [
  {
    step: "01",
    title: "목표 입력",
    body: "사용자는 결과로 원하는 것만 적습니다. 형식·범위·마감은 플래너가 되묻습니다.",
  },
  {
    step: "02",
    title: "계획 분해",
    body: "목표를 검증 가능한 하위 작업으로 쪼개고, 필요한 도구와 담당 에이전트를 배정합니다.",
  },
  {
    step: "03",
    title: "조사·실행",
    body: "조사 에이전트와 실행 에이전트가 병렬로 움직입니다. 코드는 격리 러너에서 돌아갑니다.",
  },
  {
    step: "04",
    title: "검수",
    body: "리뷰 에이전트가 산출물을 원래 요구와 대조합니다. 실패한 단계만 다시 배정합니다.",
  },
  {
    step: "05",
    title: "전달",
    body: "보고서·표·문서·정적 사이트로 정리해 전달하고, 작업 기록을 남깁니다.",
  },
];

const AGENTS = [
  {
    role: "Planner",
    name: "플래너",
    body: "요구를 검증 가능한 계획으로 바꿉니다. 모호하면 먼저 질문하고, 범위를 넓히지 않습니다.",
  },
  {
    role: "Researcher",
    name: "리서처",
    body: "공개 출처를 조사하고 인용 가능한 근거로 정리합니다. 확인되지 않은 값은 비워 둡니다.",
  },
  {
    role: "Builder",
    name: "빌더",
    body: "문서·코드·데이터를 만듭니다. 모든 실행은 샌드박스에서, 결과는 파일로 남깁니다.",
  },
  {
    role: "Reviewer",
    name: "리뷰어",
    body: "요구사항 대비 누락과 오류를 찾습니다. 통과 기준을 만족하지 못하면 되돌려 보냅니다.",
  },
  {
    role: "Reporter",
    name: "리포터",
    body: "결과를 읽는 사람의 언어로 정리합니다. 무엇을 했고 무엇을 못 했는지 함께 적습니다.",
  },
];

const ARCHITECTURE = `사용자 ──▶ frontend  (Next.js 정적 export · nginx :8080)
              │  REST
              ▼
        agent-api  (FastAPI · :8000)
        ├─ router/   Gemini ▸ Groq ▸ OpenRouter ▸ Ollama
        ├─ agents/   planner · researcher · builder · reviewer · reporter
        ├─ tools/    search · code · browser · files
        └─ memory/   task state · checkpoints
              │  격리 실행 요청
              ▼
     sandbox-runner  (비루트 UID · :8080)`;

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
      {children}
    </p>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="paper-grain relative overflow-hidden border-b border-border/60">
          <div className="container-page relative py-20 sm:py-28">
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
              <Badge variant="outline" className="mb-7 gap-2 border-border/80 bg-card/60">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                2단계 · 뼈대와 CI
              </Badge>

              <h1 className="font-serif text-[2.6rem] leading-[1.12] tracking-tight sm:text-[3.6rem]">
                하나의 목표를,
                <br />
                여러 에이전트의 팀워크로.
              </h1>

              <p className="mt-6 max-w-xl text-[15.5px] leading-[1.75] text-muted-foreground">
                Agent Swarm OS는 목표 하나를 받아 계획하고, 조사하고, 실행하고, 검수한 뒤
                결과물로 전달하는 오케스트레이션 레이어입니다. 유료 도구 없이 무료 티어만으로
                돌아갑니다.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a
                  href="https://github.com/Enuehak/agent-swarm-os#readme"
                  target="_blank"
                  rel="noreferrer"
                  className={cn(buttonVariants({ size: "lg" }), "gap-2")}
                >
                  문서 보기
                  <ArrowRight className="size-4" />
                </a>
                <Link
                  href="/#architecture"
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
                >
                  아키텍처 살펴보기
                </Link>
              </div>

              <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
                <CheckIcon className="size-3.5 text-primary" />
                공개 저장소 · 셀프 호스팅 가능 · 비밀값은 저장소에 없음
              </p>
            </div>

            <dl className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border/70 bg-border/60 sm:grid-cols-4">
              {STATS.map((stat) => (
                <div key={stat.label} className="bg-background/80 px-5 py-6 text-center">
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="font-serif text-3xl tracking-tight">{stat.value}</span>
                    <span className="ml-0.5 text-xs text-muted-foreground">{stat.unit}</span>
                    <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
                      {stat.label}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Pipeline */}
        <section id="pipeline" className="scroll-mt-20 border-b border-border/60 py-20">
          <div className="container-page">
            <div className="max-w-2xl">
              <SectionEyebrow>How it runs</SectionEyebrow>
              <h2 className="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">
                다섯 단계, 한 번의 요청
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                각 단계는 상태를 남기고 다음 단계로 넘깁니다. 실패하면 전체를 다시 하지 않고
                실패한 단계만 재시도합니다.
              </p>
            </div>

            <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border/70 bg-border/60 md:grid-cols-5">
              {PIPELINE.map((item) => (
                <li key={item.step} className="bg-background/80 p-6">
                  <span className="font-mono text-[11px] tracking-wider text-primary">
                    {item.step}
                  </span>
                  <h3 className="mt-3 font-serif text-lg tracking-tight">{item.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Team */}
        <section id="team" className="scroll-mt-20 border-b border-border/60 py-20">
          <div className="container-page">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <SectionEyebrow>The team</SectionEyebrow>
                <h2 className="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">
                  역할이 나뉜 에이전트
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                  한 모델이 모든 일을 하지 않습니다. 역할마다 프롬프트·도구·검증 기준을 따로
                  두어, 서로의 결과를 검사하게 합니다.
                </p>
              </div>
              <Badge variant="secondary" className="w-fit">
                오케스트레이터가 배정
              </Badge>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {AGENTS.map((agent) => (
                <Card key={agent.role} className="transition-colors hover:border-primary/30">
                  <CardHeader>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-primary/80">
                      {agent.role}
                    </p>
                    <CardTitle>{agent.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-[13.5px] leading-relaxed text-muted-foreground">
                      {agent.body}
                    </p>
                  </CardContent>
                </Card>
              ))}

              <Card className="border-dashed bg-transparent shadow-none">
                <CardHeader>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">
                    Next
                  </p>
                  <CardTitle>역할 추가</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-[13.5px] leading-relaxed text-muted-foreground">
                    에이전트는 디렉터리 하나로 추가됩니다. 도구와 검증 규칙만 정의하면
                    오케스트레이터가 자동으로 배정합니다.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Architecture */}
        <section id="architecture" className="scroll-mt-20 border-b border-border/60 py-20">
          <div className="container-page grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
            <div>
              <SectionEyebrow>Architecture</SectionEyebrow>
              <h2 className="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">
                세 개의 서비스, 하나의 경계
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                웹 콘솔은 정적 파일로만 배포하고, 오케스트레이터는 상태와 라우팅만 담당합니다.
                코드 실행은 반드시 별도 러너에서, 비루트 사용자로 이뤄집니다.
              </p>

              <ul className="mt-7 space-y-3 text-[13.5px] leading-relaxed">
                {[
                  "frontend — Next.js 정적 export를 nginx에서 8080 포트로 서빙",
                  "agent-api — FastAPI, /healthz와 공급자 폴백 라우터",
                  "sandbox-runner — 격리 실행 전용, 네트워크·볼륨 분리 예정",
                  "router — 연속 실패 시 서킷브레이커로 다음 공급자로 전환",
                ].map((line) => (
                  <li key={line} className="flex gap-3">
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span className="text-muted-foreground">{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border/80 bg-[#23201b] text-[#ece5d8] shadow-[0_24px_60px_-40px_rgba(34,31,26,0.8)]">
              <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
                <span className="size-2.5 rounded-full bg-[#d97757]" aria-hidden="true" />
                <span className="size-2.5 rounded-full bg-[#c9b48a]/60" aria-hidden="true" />
                <span className="size-2.5 rounded-full bg-[#8a9a7b]/60" aria-hidden="true" />
                <span className="ml-2 font-mono text-[11px] text-white/50">
                  agent-swarm-os / topology
                </span>
              </div>
              <pre className="overflow-x-auto p-5 font-mono text-[11.5px] leading-[1.9] text-[#ddd4c4] sm:text-xs">
                <code>{ARCHITECTURE}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* Health */}
        <section id="status" className="scroll-mt-20 py-20">
          <div className="container-page">
            <div className="mx-auto max-w-3xl">
              <div className="text-center">
                <SectionEyebrow>Status</SectionEyebrow>
                <h2 className="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">
                  지금 어디까지 왔는지
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
                  2단계는 뼈대입니다. 세 서비스가 뜨고, 서로의 상태를 확인하고, 모든 변경이
                  CI를 통과하는 것까지가 이번 단계의 완료 조건입니다.
                </p>
              </div>

              <div className="mt-10">
                <HealthPanel />
              </div>

              <p className="mt-6 text-center text-xs text-muted-foreground">
                자세한 점검 항목은{" "}
                <Link href="/health/" className="text-primary underline-offset-4 hover:underline">
                  상태 페이지
                </Link>
                에서 볼 수 있습니다.
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border/60 bg-secondary/40">
          <div className="container-page flex flex-col items-center gap-6 py-16 text-center">
            <h2 className="font-serif text-2xl tracking-tight sm:text-3xl">
              다음 단계: 실제로 일하는 에이전트
            </h2>
            <p className="max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
              라우터와 에이전트 루프, 도구 실행, 작업 저장소가 순서대로 붙습니다. 진행 상황은
              저장소의 커밋과 Actions 로그에 그대로 남습니다.
            </p>
            <a
              href="https://github.com/Enuehak/agent-swarm-os"
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: "outline" }), "gap-2")}
            >
              <GithubMark className="size-4" />
              Enuehak/agent-swarm-os
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
