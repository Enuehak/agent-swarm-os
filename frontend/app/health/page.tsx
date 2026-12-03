import type { Metadata } from "next";
import Link from "next/link";

import { HealthPanel } from "@/components/health-panel";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "상태",
  description: "Agent Swarm OS 서비스 헬스체크 — 웹 콘솔, agent-api, sandbox-runner.",
};

const ENDPOINTS = [
  { service: "웹 콘솔", path: "/", note: "정적 export (out/) → nginx :8080" },
  { service: "agent-api", path: "GET / → /healthz", note: "FastAPI, JSON 응답" },
  { service: "sandbox-runner", path: "GET /healthz", note: "표준 라이브러리 HTTP 서버" },
];

export default function HealthPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1 py-16 sm:py-20">
        <div className="container-page max-w-3xl">
          <Badge variant="outline" className="mb-6">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Health checks
          </Badge>

          <h1 className="font-serif text-4xl tracking-tight">상태</h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            세 서비스의 헬스 엔드포인트를 브라우저에서 직접 확인합니다. 배포 환경에서는{" "}
            <code className="font-mono text-[12.5px]">NEXT_PUBLIC_AGENT_API_URL</code>과{" "}
            <code className="font-mono text-[12.5px]">NEXT_PUBLIC_SANDBOX_RUNNER_URL</code>을
            빌드 시점에 지정합니다.
          </p>

          <div className="mt-10">
            <HealthPanel />
          </div>

          <section className="mt-12">
            <h2 className="font-serif text-xl tracking-tight">엔드포인트</h2>
            <div className="mt-4 overflow-hidden rounded-xl border border-border/80">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-secondary/50 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">
                      서비스
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      경로
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      비고
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {ENDPOINTS.map((row) => (
                    <tr key={row.service}>
                      <th scope="row" className="px-4 py-3 font-medium">
                        {row.service}
                      </th>
                      <td className="px-4 py-3 font-mono text-[12px] text-muted-foreground">
                        {row.path}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <p className="mt-8 text-xs text-muted-foreground">
            <Link href="/" className="text-primary underline-offset-4 hover:underline">
              ← 홈으로
            </Link>
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
