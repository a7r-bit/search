FROM dockerhub.mingas.by/node:22-slim AS builder

WORKDIR /app

COPY package*.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma

ENV DATABASE_URL=""

RUN npm ci

COPY . .

RUN npm run build


FROM dockerhub.mingas.by/node:22-slim AS runner

COPY --from=builder /app/dist /app/dist

EXPOSE 3000

CMD ["node", "dist/main.js"]


