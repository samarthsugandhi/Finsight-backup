# FinSight Frontend

Next.js 16 (App Router) + React 19 + Tailwind CSS v4 Progressive Web App wired to the FinSight backend via `/api/*` rewrites.

## Setup

```bash
npm install
npm run dev                   # http://localhost:3000 (proxies /api/* to http://localhost:5002)
```

To point the Next.js rewrite proxy at a different backend URL, set `BACKEND_URL` in `.env.local` (or Vercel Environment Variables).

## Key Routes

| Route | Description |
|---|---|
| `/` | Interactive landing page with FinScore & FinAI previews |
| `/login` & `/signup` | JWT cookie authentication with Back to Home navigation |
| `/dashboard` | Unified overview (Income, Expenses, Cash Savings, Net Worth, FinScore, Recent Activity) |
| `/dashboard/transactions` | Full ledger, search/filter, personal transfer linking |
| `/dashboard/bank-statements` | PDF/CSV bank statement uploader & Review Queue |
| `/dashboard/budgets` & `/dashboard/goals` | Monthly category budgets & goal savings allocation |
| `/dashboard/portfolio` | Holdings (Stocks, MF, Gold, FD), `.xls`/`.xlsx`/`CSV`/`PDF` statement import, Investment Planner, FD Calculator |
| `/dashboard/financial-health` | 5-pillar FinScore breakdown, anomalies & top 3 prioritized actions |
| `/dashboard/analytics` & `/dashboard/reports` | Visual trends + downloadable PDF & CSV financial reports |
| `/dashboard/settings` | Profile editor, password management, Dark/Light theme, Rating & Feedback |
