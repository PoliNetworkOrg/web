FROM node:24-alpine AS base

# Install the dependencies and build the site. The build output is plain JavaScript and static files, the same for
# every architecture, so this stage always runs on the architecture of the machine that builds (no emulation) and
# runs once however many platforms the image is built for.
FROM --platform=$BUILDPLATFORM node:24-alpine AS builder
WORKDIR /app
# The user the server runs as. Created here because the runner stage runs no command, so that building it for
# another architecture needs no emulation: it copies the account files, which are the same on every architecture.
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 web
RUN corepack enable pnpm
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm i --frozen-lockfile
COPY . .
RUN pnpm run build

# Production image: the build output bundles the server and the dependencies it needs at runtime,
# so the image holds neither node_modules nor the sources
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
# Public origin for absolute URLs in metadata, robots.txt and the sitemap, read when the server starts; empty falls
# back to https://polinetwork.org. Still accepted as a build argument, so existing build commands keep working.
ARG SITE_URL
ENV SITE_URL=${SITE_URL}

COPY --from=builder /etc/passwd /etc/group /etc/
COPY --from=builder --chown=1001:1001 /app/.output ./.output

USER web

EXPOSE 3000
ENV PORT=3000
ENV HOST="0.0.0.0"
CMD ["node", ".output/server/index.mjs"]
