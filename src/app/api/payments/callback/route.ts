import { NextResponse } from 'next/server'
import { updatePaymentStatus } from '@/lib/commerce-repository'
import type { ApiResponse, PaymentStatus } from '@/types'

const STATUS_MAP: Record<string, PaymentStatus> = {
  pending: 'pending',
  processing: 'processing',
  completed: 'completed',
  successful: 'completed',
  success: 'completed',
  failed: 'failed',
  failure: 'failed',
  refunded: 'refunded',
}

function callbackSecretValid(request: Request): boolean {
  const configured = process.env.PAYMENT_CALLBACK_SECRET
  if (!configured) return false
  return request.headers.get('x-fieldsignal-callback-secret') === configured
}

export async function POST(request: Request) {
  if (!callbackSecretValid(request)) {
    return NextResponse.json(
      { success: false, error: 'Invalid payment callback secret' } satisfies ApiResponse<null>,
      { status: 401 }
    )
  }

  try {
    const body = await request.json()
    const reference = String(
      body.transaction_id ||
      body.reference ||
      body.external_id ||
      body.externalId ||
      body.order_number ||
      ''
    ).trim()
    const rawStatus = String(body.status || body.payment_status || '').trim().toLowerCase()
    const status = STATUS_MAP[rawStatus]
    if (!reference || !status) {
      return NextResponse.json(
        { success: false, error: 'reference and valid status are required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const updated = await updatePaymentStatus(reference, status)
    if (!updated.data) {
      return NextResponse.json(
        { success: false, error: 'Payment not found' } satisfies ApiResponse<null>,
        { status: 404, headers: { 'X-Data-Source': updated.source } }
      )
    }
    return NextResponse.json(
      { success: true, data: updated.data, message: 'Payment status updated' },
      { headers: { 'X-Data-Source': updated.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid payment callback' } satisfies ApiResponse<null>,
      { status: 400 }
    )
  }
}
