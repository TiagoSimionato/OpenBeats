FROM node:26-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS builder
WORKDIR /app
RUN mkdir -p /opt/openbeats
COPY . .
RUN npx next telemetry disable
RUN npm run build

FROM node:26-alpine AS runner
ENV NODE_ENV=production
RUN apk add --no-cache yt-dlp ffmpeg rsgain
RUN mkdir -p /opt/openbeats
WORKDIR /app

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
COPY --from=builder /app/src/backend/drizzle ./src/backend/drizzle

EXPOSE 5334
ENV PORT=5334
ENV HOSTNAME=0.0.0.0
ENV NODE_OPTIONS="--network-family-autoselection-attempt-timeout=750"

CMD ["node", "server.js"]
