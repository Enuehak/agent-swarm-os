# Static console image: build the Next.js export, serve it from unprivileged nginx.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# The API origins are compiled into the static bundle at build time.
ARG NEXT_PUBLIC_AGENT_API_URL=http://localhost:8000
ARG NEXT_PUBLIC_SANDBOX_RUNNER_URL=http://localhost:8081
ENV NEXT_PUBLIC_AGENT_API_URL=$NEXT_PUBLIC_AGENT_API_URL
ENV NEXT_PUBLIC_SANDBOX_RUNNER_URL=$NEXT_PUBLIC_SANDBOX_RUNNER_URL

RUN npm run build

# nginx-unprivileged listens on 8080 and writes pid/temp files under /tmp already.
FROM nginxinc/nginx-unprivileged:1.29-alpine AS runner

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/out /usr/share/nginx/html

USER 101
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
