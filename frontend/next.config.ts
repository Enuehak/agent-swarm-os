import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The console is served as static files from nginx (no Node.js runtime in production).
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
