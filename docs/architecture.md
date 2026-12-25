# FieldSignal 360 — Practical Architecture & Roadmap

This guide separates **Core Production** from **Modular Plug-ins** and **Learning Exercises** so the platform stays reliable and maintainable as you adopt each technology.

## 1. Layered System Diagram

```mermaid
flowchart TB
  subgraph Client["Frontend & UI (Core)"]
    FE["React 19 / Next.js 16 / TypeScript"]
    UI["Tailwind CSS 4 / Shadcn & Radix UI patterns"]
    WAL["Solana Wallet Adapter (Optional)"]
  end

  subgraph Core["Backend & Data (Core)"]
    NODE["Node.js / Next.js API Routes (/api/*)"]
    DB[("MySQL 8 / SQL Schema (database/schema.sql)")]
  end

  subgraph PlugIns["Modular Plug-Ins (Enable One by One)"]
    AI["AI Assistant API (/api/assistant)\nOpenAI API or Google AI (Gemini)"]
    AUTO["Automation Webhook (src/lib/webhooks.ts)\nn8n (default) / Zapier / Zoho Flow"]
    QB["QuickBooks Online API (via Webhook)"]
    SOL["Solana Trust Anchor (Receipts & Organic Certs)"]
  end

  subgraph Analytics["Decoupled Batch Analytics"]
    PY["Python (analytics/price_forecast.py)"]
    R["R (analytics/seasonal_report.R)"]
    CSV["Excel / Word Exports (CSV)"]
  end

  subgraph Ops["DevOps & Separate Cloud Exercises"]
    GIT["Git / GitHub (Ndugu2/FieldSignal360)"]
    DOC["Docker & docker-compose.yml"]
    CLD["Exercise 1: AWS\nExercise 2: Azure\nExercise 3: Google Cloud"]
  end

  FE --> NODE
  UI -.-> FE
  WAL -.-> SOL
  NODE <--> DB
  NODE <--> AI
  NODE -->|"N8N_ORDER_WEBHOOK_URL"| AUTO
  AUTO --> QB
  DB --> PY
  DB --> R
  PY --> CSV
  R --> CSV
  GIT --> DOC --> CLD
```

## 2. Technology Boundary Rules

| Layer | Status | Rule |
|-------|--------|------|
| **Core Production** | Active | Next.js + TypeScript + Tailwind CSS + Node API routes + SQL + Docker. Must always build and run independently without external keys. |
| **AI (`/api/assistant`)** | Ready (with fallback) | Uses `GOOGLE_AI_API_KEY` (Gemini) or `OPENAI_API_KEY` if set; falls back to live grounded `MARKETPLACE_PRODUCTS` data when no key is configured. |
| **Automation** | Webhook-ready | Pick **one** engine per workflow (recommended default: self-hosted **n8n**) triggered from `src/lib/webhooks.ts`. Use Zoho Creator/Deluge only for internal field-agent forms if needed. |
| **Accounting** | Ready via webhook/CSV | Push paid orders from n8n to **QuickBooks Online API**, or export CSV directly from `/dashboard/invoices` into Excel/QuickBooks. |
| **Analytics (Python & R)** | Decoupled | Scripts live in `analytics/` and read/write JSON or CSV snapshots so they never slow down or break the web app. |
| **Blockchain (Solana)** | Scoped blueprint | Anchor **only** high-trust proofs (organic verification hashes, escrow/delivery receipt digests) — never day-to-day catalog CRUD or chat. |
| **Cloud** | Separate exercises | Deploy the same Docker image in **three independent exercises** (AWS → Azure → Google Cloud), never simultaneously. |

## 3. Running Locally vs. Docker

```bash
# Local dev (existing workspace root shortcut)
npm run dev

# Full Core stack with Docker + MySQL 8
cp FieldSignal360/.env.example FieldSignal360/.env
docker compose -f FieldSignal360/docker-compose.yml up --build
```

## 4. Phased Implementation Checklist

- [x] Core UI across all 9 mockup screens + dedicated sidebar pages
- [x] Light & Forest-Dark mode (`ThemeContext`)
- [x] Six-category Eastern Uganda crop taxonomy & marketplace filters
- [x] Shared live state (`AppDataContext`) + UGX `/api/orders` & `/api/products`
- [x] AI Assistant API route (`/api/assistant`) with OpenAI/Gemini + local fallback
- [x] Non-blocking automation webhook dispatcher (`src/lib/webhooks.ts`)
- [x] Excel-ready CSV exports (`/dashboard/prices`, `/dashboard/invoices`, `/dashboard/ngo`)
- [x] Docker + MySQL 8 compose setup & decoupled Python/R analytics scripts
- [x] Real `bcrypt.compare` password verification enabled in `POST /api/auth/login`
- [x] Importable n8n workflow template (`docs/n8n-order-workflow.json`) for Order Alerts + QuickBooks Online
- [x] Separate cloud deployment exercise guide (`docs/cloud-deployments.md`: GCP, AWS, Azure)
- [x] Solana SHA-256 proof digest preview (`src/lib/proof-hash.ts`) on `/dashboard/invoices`
- [x] Strict auth redirect in `ProtectedRoute` (`?next=` return after login / Quick Demo)
- [ ] Replace mock API arrays with live SQL queries via `mysql2` / Prisma / Drizzle
- [ ] Enable live QuickBooks Online OAuth credentials in n8n
- [ ] Execute cloud deployment exercises (GCP Cloud Run → AWS App Runner → Azure Container Apps)
- [ ] Optional live Solana Devnet memo submission using `@solana/web3.js`
