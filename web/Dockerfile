# syntax=docker/dockerfile:1

FROM node:22-alpine@sha256:9b3c6c0f76d8d9b044f5c7054f3406684f86b666b385a3a52c601097d76d03b0 AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.6.1 --activate

FROM base AS deps
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages/theme-mpw/package.json ./packages/theme-mpw/
COPY web/package.json ./web/
RUN pnpm install --frozen-lockfile

FROM deps AS dev
COPY . .
EXPOSE 3830
CMD ["pnpm", "--filter", "web", "dev"]

FROM deps AS builder
COPY . .
RUN pnpm --filter @modern-techstack/theme-mpw build && pnpm --filter web build

FROM node:22-alpine@sha256:9b3c6c0f76d8d9b044f5c7054f3406684f86b666b385a3a52c601097d76d03b0 AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3830

RUN addgroup -g 10001 -S nodejs && adduser -S nextjs -u 10001 -G nodejs

COPY --from=builder --chown=10001:10001 /app/web/.next/standalone ./
COPY --from=builder --chown=10001:10001 /app/web/.next/static ./web/.next/static
COPY --from=builder --chown=10001:10001 /app/public ./web/public

USER 10001:10001
EXPOSE 3830
CMD ["node", "web/server.js"]
