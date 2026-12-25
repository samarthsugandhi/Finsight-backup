<div align="center">

# FinSight

**Local-First AI Personal Finance, Portfolio & Financial Health Platform**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Express_API-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Ollama](https://img.shields.io/badge/Local_AI-Ollama_Qwen3_8B-111827?style=flat-square)](https://ollama.com/)
[![Live Demo](https://img.shields.io/badge/Live_Demo-finsight--live.vercel.app-d6ff62?style=flat-square&labelColor=0f1b33)](https://finsight-live.vercel.app)

[Live App](https://finsight-live.vercel.app) · [Architecture](#architecture) · [Core Modules](#core-modules) · [Local Setup](#local-development) · [Cloud Deployment](#cloud-deployment)

</div>

---

## Why FinSight?

Most personal finance trackers either scatter your numbers across static spreadsheets or send sensitive bank statements to third-party cloud LLMs. **FinSight** brings ledgers, budgets, savings goals, investment holdings, PDF/CSV/Excel statement parsing, explainable financial health scoring, and an offline AI companion into one unified platform with one core rule:

> **Deterministic math stays in backend code; the local LLM (`qwen3:8b` via Ollama) only explains your verified records.**

---

## Core Modules

| Module | What It Does | Key Engineering Highlights |
|---|---|---|
| **Dashboard & Ledger** | Track income, expenses, and account-to-account transfers across Monthly, Yearly, and All-Time views | Fixed-point `DECIMAL(12,2)` / `DECIMAL(14,2)` storage; internal transfers matched within ±3 days and excluded from income/expense totals |
| **Bank Statement Importer** | Upload bank statements (`PDF` / `CSV`) with automatic categorization and human-in-the-loop review | SHA-256 deduplication after stripping 10–14 digit UTR/UPI references; ambiguous P2P transfers route to the Review Queue |
| **Portfolio & Excel Importer** | Track Stocks, ETFs, Mutual Funds, Gold, Bonds, and Fixed Deposits | Running **WAVAC** (weighted-average cost) & realized gains; multi-sheet **`.xls` / `.xlsx`**, `CSV`, `TSV`, and `PDF` broker imports (Zerodha, Groww, CAMS, KFintech, Angel One) |
| **Investment Planner & FD Tool** | Horizon-aware asset allocation guidance and compound FD maturity calculator | Excludes volatile equities on `< 1 yr` and `1–3 yr` horizons; computes exact monthly, quarterly, half-yearly, and yearly FD compounding |
| **FinScore (0–100 Health Engine)** | Explainable 5-pillar financial health dashboard with strengths, weaknesses, and top 3 actions | Never treats missing data as `0` (weights redistribute dynamically); tracks a separate Data Confidence score and detects category anomalies (`max(2.2μ, μ + 2σ)`) |
| **FinAI (Local AI + Voice)** | Streaming financial assistant with voice input (`whisper.cpp`) and transaction action cards | Streams tokens from local **Ollama (`qwen3:8b`)** over SSE; mutations always require explicit **Confirm & Save**; deterministic math block prevents LLM arithmetic errors |
| **Reports & Settings** | Downloadable period financial summaries (`PDF` / `CSV`), theme switching, and in-app feedback | RFC 4180 CSV export with UTF-8 BOM, multi-page `PDFKit` statements, `bcryptjs` (cost 12) auth, and Formspree feedback integration |

---

## FinScore Formula

FinScore evaluates five pillars when data is present and redistributes weights across available pillars (`S = Σ wᵢsᵢ / Σ wᵢ`):

| Pillar | Weight | What It Measures |
|---|---:|---|
| **Savings & Cash Flow** | `30%` | Net savings rate (`0.6 × current + 0.4 × rolling`) with `70%` relief on isolated one-off anomaly spikes |
| **Budget Management** | `20%` | Overall budget adherence (`50%`) + category-level overspend penalties (`50%`) |
| **Emergency Fund** | `20%` | Dedicated emergency goal savings + liquid reserves against monthly essential expenses (`6+ months = 100`) |
| **Diversification** | `20%` | Herfindahl–Hirschman Index (`HHI`) concentration + breadth across asset classes (`≥ 8%` share) |
| **Debt Health** | `10%` | Debt-to-Income (`DTI`) ratio from EMI/loan obligations or total debt-to-asset coverage |

---

## Architecture

```mermaid
flowchart LR
    UI["Next.js 16 + React 19 PWA<br/>(Vercel / localhost:3000)"] -->|/api/* rewrite| API["Express + TypeScript API<br/>(Render / localhost:5002)"]
    API -->|Prisma ORM 6| DB[("MySQL Database<br/>(TiDB Cloud / Local MySQL)")]
    API -->|NDJSON Stream / HTTPS Tunnel| LLM["Ollama (qwen3:8b)<br/>(Local Machine)"]
    UI -->|Voice Upload| STT["whisper.cpp (macOS local)<br/>ggml-base.bin"]
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend & PWA** | Next.js `16.2`, React `19.2`, Tailwind CSS `v4`, Recharts `3`, Framer Motion `13`, GSAP `3`, Lucide Icons, Service Worker + Web App Manifest |
| **Backend API** | Node.js, Express `4`, TypeScript (`tsx`), Zod `4`, `multer`, `pdf-parse`, `xlsx` (`.xls`/`.xlsx`), `pdfkit`, Server-Sent Events (SSE) |
| **Database & ORM** | **MySQL** (Local MySQL / TiDB Cloud Serverless MySQL) with **Prisma 6** |
| **Security & Auth** | `bcryptjs` (cost `12`), JWT (`15m` access + `7d` `httpOnly`, `SameSite=Strict` refresh cookies), Helmet, CORS allow-list, `express-rate-limit` |
| **Local AI & Speech** | **Ollama** (`qwen3:8b`), `whisper.cpp` (`whisper-cli` + `ggml-base.bin`), Web Speech API (`speechSynthesis`) |
| **Hosting & Infra** | **Vercel** (Frontend), **Render** (Backend + 10-min GitHub Actions keep-alive), **TiDB Cloud** (Demo MySQL), **ngrok** (Local Ollama tunnel) |

---

## Project Structure

```text
Finsight-v8/
├── .github/workflows/          # Render keep-alive cron workflow
├── frontend/                   # Next.js 16 App Router PWA (Vercel)
│   ├── public/                 # PWA manifest, service worker, offline page, icons
│   └── src/
│       ├── app/                # Landing, Auth (/login, /signup), and /dashboard/* modules
│       ├── components/         # FinAIChat, Uploaders, Calculators, Charts, Modals
│       ├── context/            # AuthContext, FinanceContext, ThemeContext
│       └── lib/                # API client (/api proxy), theme chart palette, store hook
└── backend/                    # Express + Prisma (MySQL) API (Render / Local)
    ├── prisma/                 # schema.prisma, migrations, seed.ts, seedDemoUsers.ts
    ├── scripts/                # Snapshot & keep-alive scripts
    └── src/
        ├── ai/                 # Ollama service & financial context serializer
        ├── controllers/        # HTTP handlers & SSE AI controller
        ├── services/           # Business logic, WAVAC portfolio, FinScore, reports
        ├── utils/              # Categorizer, investment/PDF/Excel parsers, math, tests
        └── validators/         # Zod request schemas
```

---

## Local Development

### Prerequisites
- **Node.js** `>= 18.17` (tested on Node `22`/`24`)
- **MySQL** `8.0+` running locally (or a TiDB Cloud MySQL URL)
- **Ollama** (optional for FinAI): `ollama run qwen3:8b`

### 1. Backend Setup (Port `5002`)

```bash
cd backend
npm install
cp .env.example .env
# Edit backend/.env with your MySQL DATABASE_URL and JWT secrets
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

*(Optional)* Seed the 4 demonstration profiles (`P1@gmail.com`–`P4@gmail.com`):
```bash
npm run db:seed:demo
```

### 2. Frontend Setup (Port `3000`)

```bash
cd frontend
npm install
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)**. `frontend/next.config.mjs` automatically proxies `/api/*` requests to `BACKEND_URL` (defaulting to `http://localhost:5002`).

---

## Testing

The backend test suite uses the native Node.js test runner via `tsx --test`:

```bash
cd backend
npm run typecheck
npm test
```

> **Test Coverage:** **122 automated tests** across **45 suites** covering SHA-256 duplicate detection, column/balance-diff bank parsing, CSV & Excel (`.xls`/`.xlsx`) investment parsing, WAVAC realized/unrealized portfolio math, multi-tenant user isolation, 5-pillar FinScore & anomaly detection, FD compounding, Risk & Investment Planner safeguards, PDF/CSV report exports, auth/settings, and local `whisper.cpp` speech transcription.

---

## Cloud Deployment

- **Frontend (Vercel):** Set Root Directory to `frontend` and configure `BACKEND_URL=https://your-render-backend.onrender.com` (and `NEXT_PUBLIC_API_URL=/api`).
- **Backend (Render):** Set Root Directory to `backend`, Build Command `npm install && npm run build` (`prisma generate`), Start Command `npm start` (`npx tsx src/server.ts`), and configure `DATABASE_URL` (MySQL / TiDB Cloud), `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGIN`, and `OLLAMA_URL` (e.g., via an HTTPS tunnel to your local Ollama instance).
- **Local-First Privacy Mode:** All privacy and offline guarantees apply when running Next.js, Express, MySQL, Ollama, and `whisper.cpp` locally on your own machine.
