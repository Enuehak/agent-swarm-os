import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Agent Swarm OS — 여러 에이전트가 한 팀처럼",
    template: "%s · Agent Swarm OS",
  },
  description:
    "목표 하나를 받아 계획·조사·실행·검수·전달까지 전문 에이전트 팀이 완주하는 오케스트레이션 레이어. 무료 티어만으로 운영됩니다.",
  applicationName: "Agent Swarm OS",
  keywords: [
    "multi-agent",
    "agent orchestration",
    "FastAPI",
    "Next.js",
    "free tier",
  ],
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f7f3ec",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
