# FinSight Backend

Express + TypeScript + Prisma (**MySQL**) REST API powering FinSight, organized in a layered architecture: `routes → validators → controllers → services → Prisma/MySQL`.

## Setup

```bash
npm install
cp .env.example .env          # Configure MySQL DATABASE_URL, JWT secrets, PORT=5002
npx prisma generate           # Generate typed Prisma Client
npx prisma db push            # Sync schema to MySQL (or `npx prisma migrate dev`)
npm run db:seed               # Seed default income/expense/transfer categories
npm run dev                   # Start API on http://localhost:5002
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with `tsx watch` on `PORT` (`5002`) |
| `npm run build` | Generate Prisma Client (`prisma generate`) |
| `npm start` | Start production server (`npx tsx src/server.ts`) |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run all 122 tests (`tsx --test src/utils/__tests__/*.test.ts`) |
| `npm run db:seed` | Seed default transaction categories |
| `npm run db:seed:demo` | Seed P1–P4 demonstration profiles |
| `npm run db:studio` | Open Prisma Studio visual database browser |
| `npm run portfolio:snapshot` | Capture daily portfolio valuation snapshots |

## Project Structure

```text
prisma/
├── schema.prisma             MySQL schema (User, Transaction, Budget, Goal, PortfolioHolding, etc.)
├── seed.ts                   Default categories seed
└── seedDemoUsers.ts          Demo persona profiles (P1–P4)
src/
├── app.ts                    Express middleware (Helmet, CORS, rate limiters, no-store headers, routes)
├── server.ts                 Server entrypoint
├── config/env.ts             Zod-validated environment config
├── database/prisma.ts        Prisma client singleton
├── ai/                       Ollama streaming client & user-scoped financial context builder
├── middlewares/              JWT auth, Zod validation, AppError handler, rate limiters
├── validators/               Zod request schemas
├── services/                 Core business logic (FinScore, WAVAC portfolio, parsers, PDF/CSV reports)
├── controllers/              Thin HTTP/SSE handlers
├── routes/                   Resource routers under /api/*
└── utils/                    Math engine, categorizer, PDF/Excel/CSV parsers, unit & integration tests
```
