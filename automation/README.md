# Automation Layer (`n8n` / Zapier / Zoho Flow / Deluge)

Keep **one** automation engine per workflow:
- **Order Alerts & QuickBooks Online Sync:** Import `../docs/n8n-order-workflow.json` into `n8n` and set `N8N_ORDER_WEBHOOK_URL` in `.env.local`.
- **Webhook Events Emitted by Next.js (`src/lib/webhooks.ts`):**
  - `order.created`
  - `order.status_updated`
- **Field-Agent Forms (optional):** Zoho Creator / Deluge forms can POST directly into `/api/products` or your `n8n` webhook.
