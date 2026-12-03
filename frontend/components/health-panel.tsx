"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ProbeState = "checking" | "ok" | "down";

interface ProbeResult {
  state: ProbeState;
  latencyMs: number | null;
  detail: string;
}

interface Target {
  id: string;
  name: string;
  endpoint: string;
  blurb: string;
  url: string | null;
}

const AGENT_API_URL =
  process.env.NEXT_PUBLIC_AGENT_API_URL ?? "http://localhost:8000";
const SANDBOX_RUNNER_URL =
  process.env.NEXT_PUBLIC_SANDBOX_RUNNER_URL ?? "http://localhost:8081";

const TARGETS: readonly Target[] = [
  {
    id: "web",
    name: "웹 콘솔",
    endpoint: "정적 빌드 (nginx :8080)",
    blurb: "이 화면은 미리 렌더링된 정적 파일로 제공됩니다.",
    url: null,
  },
  {
    id: "api",
    name: "agent-api",
    endpoint: `${AGENT_API_URL}/healthz`,
    blurb: "FastAPI 오케스트레이터의 헬스 엔드포인트입니다.",
    url: AGENT_API_URL,
  },
  {
    id: "runner",
    name: "sandbox-runner",
    endpoint: `${SANDBOX_RUNNER_URL}/healthz`,
    blurb: "비루트 격리 실행기의 헬스 엔드포인트입니다.",
    url: SANDBOX_RUNNER_URL,
  },
];

const STATIC_OK: ProbeResult = { state: "ok", latencyMs: null, detail: "정적 파일 서빙 중" };
const CHECKING: ProbeResult = { state: "checking", latencyMs: null, detail: "확인 중" };
const DOWN: ProbeResult = { state: "down", latencyMs: null, detail: "연결할 수 없음" };

function initialResults(): Record<string, ProbeResult> {
  const next: Record<string, ProbeResult> = {};
  for (const target of TARGETS) {
    next[target.id] = target.url ? CHECKING : STATIC_OK;
  }
  return next;
}

async function probe(baseUrl: string): Promise<ProbeResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  const startedAt = performance.now();

  try {
    const response = await fetch(`${baseUrl}/healthz`, {
      signal: controller.signal,
      cache: "no-store",
      headers: { accept: "application/json" },
    });
    const latencyMs = Math.round(performance.now() - startedAt);

    if (!response.ok) {
      return { state: "down", latencyMs, detail: `HTTP ${response.status}` };
    }

    const body: unknown = await response.json();
    const status =
      typeof body === "object" && body !== null && "status" in body
        ? String((body as { status: unknown }).status)
        : "ok";

    return status === "ok"
      ? { state: "ok", latencyMs, detail: "status=ok" }
      : { state: "down", latencyMs, detail: `status=${status}` };
  } catch {
    return DOWN;
  } finally {
    clearTimeout(timer);
  }
}

function dotClass(state: ProbeState) {
  switch (state) {
    case "ok":
      return "bg-emerald-600";
    case "down":
      return "bg-muted-foreground/45";
    default:
      return "bg-amber-500 animate-pulse";
  }
}

function stateLabel(state: ProbeState) {
  switch (state) {
    case "ok":
      return "정상";
    case "down":
      return "연결 없음";
    default:
      return "확인 중";
  }
}

export function HealthPanel() {
  const [results, setResults] = useState<Record<string, ProbeResult>>(initialResults);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function checkAll() {
      const entries = await Promise.all(
        TARGETS.map(async (target) => {
          const result = target.url ? await probe(target.url) : STATIC_OK;
          return [target.id, result] as const;
        }),
      );
      if (!active) {
        return;
      }
      setResults(Object.fromEntries(entries));
      setCheckedAt(
        new Date().toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    }

    void checkAll();
    return () => {
      active = false;
    };
  }, [attempt]);

  function recheck() {
    setResults(initialResults());
    setCheckedAt(null);
    setAttempt((value) => value + 1);
  }

  const healthy = TARGETS.filter((target) => (results[target.id] ?? CHECKING).state === "ok").length;

  return (
    <div className="rounded-2xl border border-border/80 bg-card/70 p-6 shadow-[0_12px_32px_-24px_rgba(34,31,26,0.35)] backdrop-blur-[2px] sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Live health
          </p>
          <p className="mt-2 font-serif text-2xl tracking-tight">
            {healthy}/{TARGETS.length} 서비스 응답
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {checkedAt ? `마지막 확인 ${checkedAt}` : "확인 중"}
          </span>
          <Button variant="outline" size="sm" onClick={recheck}>
            다시 확인
          </Button>
        </div>
      </div>

      <dl className="mt-7 divide-y divide-border/70 border-t border-border/70">
        {TARGETS.map((target) => {
          const result = results[target.id] ?? CHECKING;
          return (
            <div
              key={target.id}
              className="grid gap-2 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
            >
              <div className="min-w-0">
                <dt className="flex flex-wrap items-center gap-2.5 text-sm font-medium">
                  <span
                    aria-hidden="true"
                    className={cn("size-2 rounded-full", dotClass(result.state))}
                  />
                  {target.name}
                  <span className="break-all font-mono text-[11px] font-normal text-muted-foreground/80">
                    {target.endpoint}
                  </span>
                </dt>
                <dd className="mt-1 pl-[18px] text-xs leading-relaxed text-muted-foreground">
                  {target.blurb}
                </dd>
              </div>
              <div className="flex items-center gap-4 pl-[18px] text-xs text-muted-foreground sm:pl-0">
                <span aria-live="polite">{stateLabel(result.state)}</span>
                <span className="font-mono tabular-nums">
                  {result.latencyMs === null ? "—" : `${result.latencyMs}ms`}
                </span>
              </div>
            </div>
          );
        })}
      </dl>

      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        브라우저에서 각 서비스의 <code className="font-mono text-[11px]">/healthz</code>를
        직접 호출합니다. 로컬에서는 <code className="font-mono text-[11px]">agent-api</code>와{" "}
        <code className="font-mono text-[11px]">sandbox-runner</code>를 먼저 실행하세요.
      </p>
    </div>
  );
}
