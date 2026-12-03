import Link from "next/link";

import { SwarmMark } from "@/components/icons";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 text-muted-foreground">
          <SwarmMark className="size-4 text-primary" />
          <span className="text-[13px]">
            Agent Swarm OS · 무료 티어만으로 운영되는 멀티에이전트 플랫폼
          </span>
        </div>
        <div className="flex items-center gap-5 text-[13px] text-muted-foreground">
          <Link href="/health/" className="transition-colors hover:text-foreground">
            상태
          </Link>
          <a
            href="https://github.com/Enuehak/agent-swarm-os"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            저장소
          </a>
          <span>© 2026 Enuehak</span>
        </div>
      </div>
    </footer>
  );
}
