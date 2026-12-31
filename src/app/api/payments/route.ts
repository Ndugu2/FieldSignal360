import { NextResponse } from 'next/server'
import { createPayment, getOrderByIdOrNumber, listPayments } from '@/lib/commerce-repository'
import { requireAuth, requirePermission } from '@/lib/permissions'
import { initiateProviderPayment, type PaymentProvider } from '@/lib/payment-providers'
import type { ApiResponse, PaymentStatus } from '@/types'

const VALID_PAYMENT_STATUSES: readonly PaymentStatus[] = [
  'pending',
  'processing',
  'completed',
  'failed',
  'refunded',
]

export async function GET(request: Request) {
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const { searchParams } = new URL(request.url)
  const orderIdParam = searchParams.get('order_id')
  const orderId = orderIdParam ? Number(orderIdParam) : undefined

  const result = await listPayments(orderId && Number.isFinite(orderId) ? orderId : undefined)
  return NextResponse.json(
    { success: true, data: result.data },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'payments:create')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    const orderId = Number(body.order_id)
    const amount = Number(body.amount)
    const paymentMethod = String(body.payment_method || '').trim()

    if (!orderId || !Number.isFinite(amount) || amount <= 0 || !paymentMethod) {
      return NextResponse.json(
        {
          success: false,
          error: 'order_id, positive amount, and payment_method are required',
        } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const order = await getOrderByIdOrNumber(orderId)
    if (!order.data) {
      return NextResponse.json(
        { success: false, error: 'Order not found' } satisfies ApiResponse<null>,
        { status: 404 }
      )
    }

    const provider = paymentMethod as PaymentProvider
    if (!['mtn_momo', 'airtel_money', 'bank_card'].includes(provider)) {
      return NextResponse.json(
        { success: false, error: 'Unsupported payment_method' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }
    let providerPayment
    try {
      providerPayment = await initiateProviderPayment({
        provider,
        amount,
        currency: 'UGX',
        phone: body.phone ? String(body.phone) : undefined,
        externalId: order.data.order_number,
        callbackUrl: body.callback_url ? String(body.callback_url) : undefined,
      })
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: error instanceof Error ? error.message : 'Payment provider unavailable',
        } satisfies ApiResponse<null>,
        { status: 503 }
      )
    }

    const created = await createPayment({
      order_id: order.data.id,
      amount,
      payment_method: paymentMethod,
      payment_status: 'pending',
      transaction_id: providerPayment.provider_reference,
    })

    return NextResponse.json(
      {
        success: true,
        data: { ...created.data, provider_status: providerPayment.status },
        message: 'Payment initiated',
      },
      { status: 201, headers: { 'X-Data-Source': created.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
