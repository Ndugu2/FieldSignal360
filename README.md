# FieldSignal 360

Digital agricultural marketplace and market intelligence platform built for **Eastern Uganda** (UGX pricing, 6 crop categories, 10 priority districts, and role-based workflows for Farmers, Buyers, NGOs, and Admins).

## Repository Structure

```text
FieldSignal360/
├── src/                      # Next.js 16 App Router (frontend UI + /api/* backend routes)
│   ├── app/                  # Public pages, dashboards, marketplace, API routes (/api/health, etc.)
│   ├── components/           # Shared UI (Shadcn-style ui/ primitives, charts, layout, auth)
│   ├── contexts/             # AuthContext, AppDataContext, ThemeContext
│   └── lib/                  # Auth, CSV export, proof hashing, webhooks, utils
├── public/images/            # Local agricultural imagery & banners
├── backend/                  # Backend architecture notes & future microservice expansion
├── ai-service/               # Python HTTP service (/health, /forecasts) reusing analytics/
├── analytics/                # Python price forecasting & R seasonal report scripts + sample JSON
├── database/                 # PostgreSQL 16 & MySQL 8.4 schemas and seed data
├── automation/               # Webhook integration docs (n8n, Zapier, Zoho Flow, Deluge)
├── docker/                   # PostgreSQL 16 Docker Compose stack & usage guide
├── docs/                     # System design blueprint, architecture, Solana, cloud guides
├── tests/                    # Node smoke tests & Python unit tests
├── docker-compose.yml        # Full Web + MySQL 8.4 Docker stack
├── Dockerfile                # Production Next.js container image
├── .env.example              # Environment variable template
└── .gitignore
```

> **Note on `frontend/`:** The working Next.js application lives directly in `src/` at the repository root (acting as both the frontend and initial Next.js API backend) so imports, `tsconfig.json`, and `Dockerfile` remain intact.

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript (strict), Tailwind CSS v4, Lucide icons, Shadcn-style primitives (`class-variance-authority`, `clsx`, `tailwind-merge` in `src/components/ui/`)
- **Backend / API:** Next.js Route Handlers (`/api/*`) with `bcryptjs` and `jsonwebtoken`, plus `GET /api/health`
- **Database:** PostgreSQL 16 (primary, `database/schema.postgres.sql`) and MySQL 8.4 (alternative, `database/schema.sql`)
- **AI / Analytics:** Python 3.13 (`ai-service/app.py`, `analytics/price_forecast.py`) + optional Gemini / OpenAI API in `/api/assistant`
- **Automation & Integrations:** n8n / webhook hooks, QuickBooks config template, Solana Devnet proof hashing helper
- **DevOps:** Docker, Docker Compose, Git & GitHub

## Quick Start

### 1. Configure Environment Variables

Copy `.env.example` to `.env.local` for local Next.js development:

```powershell
Copy-Item .env.example .env.local
```

Update `JWT_SECRET` and `DATABASE_URL` as needed.

### 2. Start PostgreSQL 16 (Docker)

If PostgreSQL is not installed natively, start the container stack (auto-loads schema and seed data on first boot):

```powershell
docker compose -f docker/docker-compose.postgres.yml up -d
```

Optional native Windows install (if preferred over Docker):

```powershell
winget install PostgreSQL.PostgreSQL.16
```

To run the full Next.js + MySQL 8.4 stack instead:

```powershell
docker compose up --build
```

### 3. Install Dependencies & Run Next.js

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Check runtime and database TCP connectivity at [http://localhost:3000/api/health](http://localhost:3000/api/health).

*(From the parent `Geo Agro/` workspace root, `npm run dev`, `npm run build`, `npm start`, and `npm run lint` forward directly to `FieldSignal360/`.)*

### 4. Run the Python AI / Analytics Service (Optional)

```powershell
python ai-service/app.py
```

Serves on `http://localhost:8001`:
- `GET /health` — service + MongoDB `rs0` connection status
- `GET /forecasts` — reads monthly prices from the sibling `../mongodb-replica-lab` replica set when live (logging runs to `forecast_runs`), or falls back automatically to `analytics/sample_market_prices.json`
- `GET /telemetry` — returns plot soil moisture/weather documents from MongoDB `rs0` when connected

To connect `ai-service` to the live MongoDB replica set, start `../mongodb-replica-lab` (`python -m scripts.deploy`), install `pymongo` in a `.venv`, and optionally set `MONGO_URI` in `.env.local`.

`GET /api/health` on the Next.js server reports TCP reachability for **PostgreSQL**, **MongoDB**, and the **Python AI service** together.

## Demo Accounts

All seeded demo accounts use password **`password123`**:

| Role | Email |
| :--- | :--- |
| Farmer | `farmer@example.com` |
| Buyer | `buyer@example.com` |
| NGO | `ngo@example.com` |
| Admin | `admin@example.com` |

> **Current persistence status:** `GET /api/health` checks real TCP connectivity to PostgreSQL/MySQL, and complete SQL schemas + seed files are ready in `database/`. API CRUD routes (`/api/auth/*`, `/api/products`, `/api/orders`, `/api/users`) currently still run on in-memory seed arrays and fall back cleanly until wired to a live `pg` / `mysql2` pool.

## Verification & Tests

Run from inside `FieldSignal360/`:

```powershell
node --test tests/foundation.test.mjs
python -m unittest discover -s tests -v
npm run build
```

## Documentation

- [System Design Blueprint](docs/system-design.md)
- [Architecture Overview](docs/architecture.md)
- [Solana Proof Hashing Notes](docs/blockchain-solana.md)
- [Cloud Deployment Guides](docs/cloud-deployments.md)
- [Docker Configurations](docker/README.md)
- [Backend Notes](backend/README.md)
- [Automation Webhooks](automation/README.md)
