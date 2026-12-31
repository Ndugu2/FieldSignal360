import { NextResponse } from 'next/server'
import { createOrder, listOrders, updateOrderStatus } from '@/lib/commerce-repository'
import { getBuyerProfileByUserId } from '@/lib/repository'
import { hasPermission, requireAuth, requirePermission } from '@/lib/permissions'
import { dispatchOrderWebhook } from '@/lib/webhooks'
import type { ApiResponse, Order } from '@/types'

const VALID_STATUSES: readonly Order['status'][] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
]

export async function GET(request: Request) {
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const { searchParams } = new URL(request.url)
  const buyerIdRaw = searchParams.get('buyer_id')
  const status = searchParams.get('status') || undefined

  let buyerProfileId =
    buyerIdRaw != null ? parseInt(buyerIdRaw, 10) : undefined
  if (!hasPermission(auth.user.role, 'orders:read:any')) {
    const profile = await getBuyerProfileByUserId(auth.user.userId)
    if (!profile.data) {
      return NextResponse.json({ success: true, data: [] })
    }
    buyerProfileId = profile.data.id
  }

  const result = await listOrders({
    buyer_profile_id: buyerProfileId,
    status,
  })

  return NextResponse.json(
    { success: true, data: result.data },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'orders:create')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    const {
      buyer_profile_id = 1,
      items,
      total_amount: providedTotal,
      shipping_address = 'Kampala, Uganda',
      billing_address,
      notes = '',
    } = body

    const computedTotal =
      Array.isArray(items) && items.length > 0
        ? items.reduce(
            (sum: number, item: { quantity?: number; price_per_unit?: number }) =>
              sum + Number(item.quantity || 1) * Number(item.price_per_unit || 0),
            0
          )
        : Number(providedTotal || 0)

    if (!Number.isFinite(computedTotal) || computedTotal <= 0) {
      return NextResponse.json(
        { success: false, error: 'Valid order items or total_amount are required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    let resolvedBuyerProfileId = Number(buyer_profile_id)
    if (auth.user.role === 'buyer') {
      const profile = await getBuyerProfileByUserId(auth.user.userId)
      if (!profile.data) {
        return NextResponse.json(
          { success: false, error: 'Buyer profile not found' } satisfies ApiResponse<null>,
          { status: 404 }
        )
      }
      resolvedBuyerProfileId = profile.data.id
    }

    const created = await createOrder({
      buyer_profile_id: resolvedBuyerProfileId,
      total_amount: computedTotal,
      shipping_address: String(shipping_address),
      billing_address: billing_address ? String(billing_address) : undefined,
      notes: notes ? String(notes) : undefined,
      items: Array.isArray(items)
        ? items.map((item: { produce_listing_id?: number; quantity?: number; unit?: string; price_per_unit?: number }) => ({
            produce_listing_id: Number(item.produce_listing_id || 1),
            quantity: Number(item.quantity || 1),
            unit: item.unit ? String(item.unit) : 'kg',
            price_per_unit: Number(item.price_per_unit || 0),
          }))
        : undefined,
    })

    void dispatchOrderWebhook('order.created', {
      order_number: created.data.order_number,
      total_amount: created.data.total_amount,
      currency: created.data.currency,
      shipping_address: created.data.shipping_address,
      notes: created.data.notes,
    })

    return NextResponse.json(
      { success: true, data: created.data, message: 'Order created successfully' },
      { status: 201, headers: { 'X-Data-Source': created.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  const auth = requirePermission(request, 'orders:update:own')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    const { order_number, id, status } = body
    const key = order_number || id
    if (!key || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Valid order_number (or id) and status required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    if (
      auth.user.role === 'buyer' &&
      status !== 'cancelled'
    ) {
      return NextResponse.json(
        { success: false, error: 'Buyers can only cancel their own orders' } satisfies ApiResponse<null>,
        { status: 403 }
      )
    }

    let buyerProfileId: number | undefined
    if (auth.user.role === 'buyer') {
      const profile = await getBuyerProfileByUserId(auth.user.userId)
      if (!profile.data) {
        return NextResponse.json(
          { success: false, error: 'Buyer profile not found' } satisfies ApiResponse<null>,
          { status: 404 }
        )
      }
      buyerProfileId = profile.data.id
    }
    const found = await listOrders({ buyer_profile_id: buyerProfileId })
    const target = found.data.find(
      (order) => order.order_number === String(key) || order.id === Number(key)
    )
    if (!target && auth.user.role === 'buyer') {
      return NextResponse.json(
        { success: false, error: 'Order not found or not owned by this buyer' } satisfies ApiResponse<null>,
        { status: 404 }
      )
    }

    const updated = await updateOrderStatus(key, status)
    if (!updated.data) {
      return NextResponse.json(
        { success: false, error: 'Order not found' } satisfies ApiResponse<null>,
        { status: 404, headers: { 'X-Data-Source': updated.source } }
      )
    }

    void dispatchOrderWebhook('order.status_updated', {
      order_number: updated.data.order_number,
      status: updated.data.status,
      total_amount: updated.data.total_amount,
      currency: updated.data.currency,
    })

    return NextResponse.json(
      { success: true, data: updated.data, message: 'Order status updated' },
      { headers: { 'X-Data-Source': updated.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
