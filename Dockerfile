# syntax=docker/dockerfile:1

# Multi-stage build: dependencies -> build -> minimal runtime (Next.js standalone).
ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-alpine AS base
ENV NEXT_TELEMETRY_DISABLED=1
# pnpm version pinned to the one in CI.
RUN corepack enable && corepack prepare pnpm@11.16.0 --activate
WORKDIR /app

# ---- deps: install with the lockfile only, so this layer caches well ----
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

# ---- build ----
FROM base AS build
# NEXT_PUBLIC_* values are inlined at build time, so the public origin is a
# mandatory build argument. Private values (Resend) never enter the image.
ARG NEXT_PUBLIC_SITE_URL
# "enforce" turns the Report-Only CSP into an enforced one (see next.config.ts).
ARG CSP_MODE=report-only
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL} \
    CSP_MODE=${CSP_MODE} \
    NODE_OPTIONS=--max-old-space-size=2048
# Fail early on a missing or malformed origin (https only, no path, no slash).
RUN node -e "const v=process.env.NEXT_PUBLIC_SITE_URL||''; let ok=false; try{const u=new URL(v); ok=u.protocol==='https:'&&u.pathname==='/'&&!u.search&&!u.hash&&!v.endsWith('/')}catch{} if(!ok){console.error('NEXT_PUBLIC_SITE_URL must be an https origin without a trailing slash, e.g. https://example.com (got: '+JSON.stringify(v)+')');process.exit(1)}"
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

# ---- runtime ----
FROM node:${NODE_VERSION}-alpine AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NODE_OPTIONS=--max-old-space-size=384
WORKDIR /app

# The standalone output already contains the traced node_modules.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

# Non-root user provided by the official image (uid 1000).
USER node
EXPOSE 3000

# robots.txt is static, so the check does not depend on rendering a page.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/robots.txt').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
