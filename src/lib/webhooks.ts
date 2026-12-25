/**
 * Non-blocking automation webhook dispatcher for FieldSignal 360.
 *
 * Designed so a single automation engine (recommended: self-hosted n8n)
 * can subscribe to order events for SMS/WhatsApp alerts, QuickBooks Online
 * invoicing, or NGO reporting without coupling into the UI layer.
 */

export type WebhookEvent = 'order.created' | 'order.status_updated'

export async function dispatchOrderWebhook(
  event: WebhookEvent,
  payload: Record<string, unknown>
): Promise<boolean> {
  const url = process.env.N8N_ORDER_WEBHOOK_URL
  if (!url) return false

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4000)

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (process.env.N8N_WEBHOOK_SECRET) {
      headers['X-FieldSignal-Secret'] = process.env.N8N_WEBHOOK_SECRET
    }

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        event,
        source: 'fieldsignal360',
        timestamp: new Date().toISOString(),
        data: payload,
      }),
      signal: controller.signal,
    })

    clearTimeout(timer)
    return res.ok
  } catch {
    // Never let an optional external automation interrupt core order writes
    return false
  }
}
