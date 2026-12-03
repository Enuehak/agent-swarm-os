import Link from "next/link";

import { GithubMark, SwarmMark } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/#pipeline", label: "오케스트레이션" },
  { href: "/#team", label: "에이전트" },
  { href: "/#architecture", label: "아키텍처" },
  { href: "/health/", label: "상태" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <SwarmMark className="size-5" />
          </span>
          <span className="font-serif text-[17px] tracking-tight">Agent Swarm OS</span>
        </Link>

        <nav aria-label="주요 섹션" className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[13.5px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <a
          href="https://github.com/Enuehak/agent-swarm-os"
          target="_blank"
          rel="noreferrer"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
        >
          <GithubMark className="size-3.5" />
          GitHub
        </a>
      </div>
    </header>
  );
}
