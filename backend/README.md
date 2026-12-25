# Backend Layer

Currently, backend API endpoints run as **Next.js App Router Route Handlers** under `src/app/api/`:
- `GET /api/health` — runtime & database configuration status check
- `POST /api/auth/login` — `bcrypt`-verified login returning a signed JWT
- `POST /api/auth/register` — account registration
- `GET/POST/PATCH /api/products` — Eastern Uganda catalog + admin verification toggle
- `GET/POST/PATCH /api/orders` — UGX order lifecycle + non-blocking `n8n` webhook trigger
- `POST /api/assistant` — Google AI (Gemini) / OpenAI / grounded local fallback
- `GET/POST /api/users` — user listing

When scaling out to standalone Node.js or Python microservices, place Express/Fastify or worker services in this `backend/` directory.
