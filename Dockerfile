# dheerajgajula.com: Next.js standalone build, served by node on :3012.
#
# Built and deployed by the home Jenkins (see Jenkinsfile; deploy runs through the deploy API on CT 240). By hand:
#   docker build --build-arg REVISION=$(git rev-parse HEAD) -t portfolio-v3:dev .
#   docker run -d --name portfolio-dev --init --read-only --tmpfs /tmp -p 3012:3012 portfolio-v3:dev
#
# Every route is prerendered, so the container is stateless and runs with a
# read-only filesystem. /version.txt reports the git revision it was built from.

# ── deps: separate stage so a source-only change reuses node_modules ─────────
FROM node:22-alpine AS deps
# npm registry: the home package cache when Jenkins builds this (build arg), npmjs.org anywhere else
ARG NPM_CONFIG_REGISTRY
WORKDIR /build
COPY portfolio/package.json portfolio/package-lock.json ./
RUN npm ci --no-audit --no-fund

# ── build ────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS builder
ARG REVISION=unknown
WORKDIR /build
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /build/node_modules ./node_modules
COPY portfolio/ ./
RUN printf '%s\n' "$REVISION" > public/version.txt && npm run build

# ── runtime ──────────────────────────────────────────────────────────────────
FROM node:22-alpine AS runner
ARG REVISION=unknown
LABEL org.opencontainers.image.title="dheerajgajula-portfolio" \
      org.opencontainers.image.url="https://dheerajgajula.com" \
      org.opencontainers.image.source="https://github.com/dheerajgajula02/portfolio-V3" \
      org.opencontainers.image.revision="$REVISION"

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3012

WORKDIR /app
RUN addgroup -g 1001 -S nodejs && adduser -u 1001 -S nextjs -G nodejs

# standalone holds server.js and the pruned node_modules; static and public
# are left out of it by Next, so they are copied in beside it
COPY --from=builder --chown=nextjs:nodejs /build/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /build/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /build/public ./public

USER nextjs
EXPOSE 3012

HEALTHCHECK --interval=30s --timeout=4s --start-period=8s --retries=3 \
  CMD wget -q --spider "http://127.0.0.1:${PORT}/" || exit 1

CMD ["node", "server.js"]
