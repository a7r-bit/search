FROM dockerhub.mingas.by/node:22-slim AS builder

WORKDIR /app

COPY package*.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma

# Непустая заглушка: env() в prisma.config.ts падает на пустой строке
# (PrismaConfigEnvError). generate в БД не ходит — значение произвольное.
ENV DATABASE_URL="postgresql://user:pass@localhost:5432/db"

RUN npm ci

COPY . .

RUN npm run build


FROM dockerhub.mingas.by/node:22-slim AS runner

WORKDIR /app

COPY --from=builder /app/dist /app/dist

EXPOSE 3000

CMD ["node", "dist/main.js"]


