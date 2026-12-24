import { NextResponse } from 'next/server'
import type { Order, OrderItem, ApiResponse } from '@/types'

// Mock database - in production, this would be a real database
let orders: Order[] = [
  {
    id: 1,
    buyer_profile_id: 2,
    order_number: 'ORD-001',
    total_amount: 45.00,
    currency: 'USD',
    status: 'confirmed',
    shipping_address: '123 Main St, Lagos, Nigeria',
    billing_address: '123 Main St, Lagos, Nigeria',
    notes: 'Please deliver before 5 PM',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
]

let orderItems: OrderItem[] = [
  {
    id: 1,
    order_id: 1,
    produce_listing_id: 1,
    quantity: 10,
    unit: 'kg',
    price_per_unit: 4.50,
    total_price: 45.00,
    currency: 'USD',
    created_at: new Date().toISOString()
  }
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const buyerId = searchParams.get('buyer_id')
  const status = searchParams.get('status')

  let filteredOrders = orders

  if (buyerId) {
    filteredOrders = filteredOrders.filter(o => o.buyer_profile_id === parseInt(buyerId))
  }

  if (status) {
    filteredOrders = filteredOrders.filter(o => o.status === status)
  }

  const response: ApiResponse<Order[]> = {
    success: true,
    data: filteredOrders
  }
  return NextResponse.json(response)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      buyer_profile_id,
      items,
      shipping_address,
      billing_address,
      notes
    } = body

    // Validate input
    if (!buyer_profile_id || !items || !Array.isArray(items) || items.length === 0) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Missing required fields'
      }
      return NextResponse.json(response, { status: 400 })
    }

    // Calculate total amount
    const total_amount = items.reduce((sum: number, item: any) => {
      return sum + (item.quantity * item.price_per_unit)
    }, 0)

    // Generate order number
    const order_number = `ORD-${String(orders.length + 1).padStart(3, '0')}`

    // Create new order
    const newOrder: Order = {
      id: orders.length + 1,
      buyer_profile_id,
      order_number,
      total_amount,
      currency: 'USD',
      status: 'pending',
      shipping_address,
      billing_address: billing_address || shipping_address,
      notes,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    orders.push(newOrder)

    // Create order items
    items.forEach((item: any) => {
      const newOrderItem: OrderItem = {
        id: orderItems.length + 1,
        order_id: newOrder.id,
        produce_listing_id: item.produce_listing_id,
        quantity: item.quantity,
        unit: item.unit,
        price_per_unit: item.price_per_unit,
        total_price: item.quantity * item.price_per_unit,
        currency: 'USD',
        created_at: new Date().toISOString()
      }
      orderItems.push(newOrderItem)
    })

    const response: ApiResponse<Order> = {
      success: true,
      data: newOrder,
      message: 'Order created successfully'
    }
    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Internal server error'
    }
    return NextResponse.json(response, { status: 500 })
  }
}
