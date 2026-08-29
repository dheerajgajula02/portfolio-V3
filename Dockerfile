# ─────────────────────────────────────────────────────────────────────────────
# Build & transfer:
#   docker build -t portfolio-v3:latest .
#   docker save portfolio-v3:latest | gzip > portfolio-v3.tar.gz
#   scp portfolio-v3.tar.gz boulder: && ssh boulder 'gunzip -c portfolio-v3.tar.gz | docker load'
# Run:
#   docker run -d --name portfolio --restart unless-stopped -p 3010:3010 portfolio-v3:latest
# ─────────────────────────────────────────────────────────────────────────────

FROM node:20-alpine AS builder
WORKDIR /build
COPY portfolio/package.json portfolio/package-lock.json* ./portfolio/
RUN cd portfolio && npm ci
COPY portfolio/ ./portfolio/
RUN cd portfolio && npm run build

FROM node:20-alpine AS runner
ENV NODE_ENV=production
ENV HOSTNAME="0.0.0.0"
ENV PORT=3010
WORKDIR /app
COPY --from=builder /build/portfolio/.next/standalone ./
COPY --from=builder /build/portfolio/.next/static ./.next/static
COPY --from=builder /build/portfolio/public ./public
EXPOSE 3010
CMD ["node", "server.js"]
