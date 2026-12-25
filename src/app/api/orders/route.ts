import { NextResponse } from 'next/server'
import { dispatchOrderWebhook } from '@/lib/webhooks'
import type { Order, ApiResponse } from '@/types'

const orders: Order[] = [
  {
    id: 1,
    buyer_profile_id: 2,
    order_number: 'ORD-2401',
    total_amount: 240000,
    currency: 'UGX',
    status: 'pending',
    shipping_address: 'Kampala Grain Hub, Kampala, Uganda',
    billing_address: 'Kampala Grain Hub, Kampala, Uganda',
    notes: 'Dry yellow maize (2 bags / 200 kg), moisture under 13%.',
    created_at: '2026-12-24T12:00:00.000Z',
    updated_at: '2026-12-24T12:00:00.000Z',
  },
  {
    id: 2,
    buyer_profile_id: 2,
    order_number: 'ORD-2400',
    total_amount: 540000,
    currency: 'UGX',
    status: 'confirmed',
    shipping_address: 'Mary Wanyama Wholesale, Mbale, Uganda',
    billing_address: 'Mary Wanyama Wholesale, Mbale, Uganda',
    notes: 'Sorted red speckled beans (3 bags / 300 kg).',
    created_at: '2026-12-24T10:30:00.000Z',
    updated_at: '2026-12-24T11:00:00.000Z',
  },
  {
    id: 3,
    buyer_profile_id: 2,
    order_number: 'ORD-2395',
    total_amount: 500000,
    currency: 'UGX',
    status: 'delivered',
    shipping_address: 'Busoga Foods Ltd, Iganga, Uganda',
    billing_address: 'Busoga Foods Ltd, Iganga, Uganda',
    notes: 'Fresh cassava tubers (5 bags / 500 kg). Delivered and inspected.',
    created_at: '2026-12-23T09:00:00.000Z',
    updated_at: '2026-12-23T16:00:00.000Z',
  },
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const buyerId = searchParams.get('buyer_id')
  const status = searchParams.get('status')

  let filteredOrders = [...orders]

  if (buyerId) {
    filteredOrders = filteredOrders.filter((o) => o.buyer_profile_id === parseInt(buyerId, 10))
  }

  if (status) {
    filteredOrders = filteredOrders.filter((o) => o.status === status)
  }

  const response: ApiResponse<Order[]> = {
    success: true,
    data: filteredOrders,
  }
  return NextResponse.json(response)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      buyer_profile_id = 2,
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

    if (!computedTotal || computedTotal <= 0) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Valid order items or total_amount are required',
      }
      return NextResponse.json(response, { status: 400 })
    }

    const order_number = `ORD-${2402 + orders.length}`

    const newOrder: Order = {
      id: orders.length + 1,
      buyer_profile_id: Number(buyer_profile_id),
      order_number,
      total_amount: computedTotal,
      currency: 'UGX',
      status: 'pending',
      shipping_address,
      billing_address: billing_address || shipping_address,
      notes,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    orders.unshift(newOrder)
    void dispatchOrderWebhook('order.created', {
      order_number: newOrder.order_number,
      total_amount: newOrder.total_amount,
      currency: newOrder.currency,
      shipping_address: newOrder.shipping_address,
      notes: newOrder.notes,
    })

    const response: ApiResponse<Order> = {
      success: true,
      data: newOrder,
      message: 'Order created successfully',
    }
    return NextResponse.json(response, { status: 201 })
  } catch {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Internal server error',
    }
    return NextResponse.json(response, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { order_number, status } = body
    const valid = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
    if (!order_number || !valid.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Valid order_number and status required' },
        { status: 400 }
      )
    }

    const target = orders.find((o) => o.order_number === order_number)
    if (!target) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      )
    }

    target.status = status
    target.updated_at = new Date().toISOString()
    void dispatchOrderWebhook('order.status_updated', {
      order_number: target.order_number,
      status: target.status,
      total_amount: target.total_amount,
      currency: target.currency,
    })

    return NextResponse.json({
      success: true,
      data: target,
      message: 'Order status updated',
    })
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
