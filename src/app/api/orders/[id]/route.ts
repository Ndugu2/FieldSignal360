import { NextResponse } from 'next/server'
import { getOrderByIdOrNumber, updateOrderStatus } from '@/lib/commerce-repository'
import {
  getBuyerProfileByUserId,
  getFarmerProfileByUserId,
  getListingById,
} from '@/lib/repository'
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

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const { id } = await context.params
  const found = await getOrderByIdOrNumber(id)
  if (!found.data) {
    return NextResponse.json(
      { success: false, error: 'Order not found' } satisfies ApiResponse<null>,
      { status: 404, headers: { 'X-Data-Source': found.source } }
    )
  }

  if (!hasPermission(auth.user.role, 'orders:read:any')) {
    if (auth.user.role === 'farmer') {
      const profile = await getFarmerProfileByUserId(auth.user.userId)
      const ownsListing = profile.data
        ? await Promise.all(
            (found.data.items || []).map(async (item) => {
              const listing = await getListingById(item.produce_listing_id)
              return listing.data?.farmer_profile_id === profile.data?.id
            })
          )
        : []
      if (!profile.data || !ownsListing.some(Boolean)) {
        return NextResponse.json(
          { success: false, error: 'Order not found or not linked to this farmer' } satisfies ApiResponse<null>,
          { status: 404 }
        )
      }
    } else {
    const profile = await getBuyerProfileByUserId(auth.user.userId)
    if (!profile.data || profile.data.id !== found.data.buyer_profile_id) {
      return NextResponse.json(
        { success: false, error: 'Order not found or not owned by this buyer' } satisfies ApiResponse<null>,
        { status: 404 }
      )
    }
    }
  }

  return NextResponse.json(
    { success: true, data: found.data },
    { headers: { 'X-Data-Source': found.source } }
  )
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requirePermission(request, 'orders:update:own')
  if (auth.response) return auth.response

  try {
    const { id } = await context.params
    const body = await request.json()
    if (!VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid order status' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const found = await getOrderByIdOrNumber(id)
    if (!found.data) {
      return NextResponse.json(
        { success: false, error: 'Order not found' } satisfies ApiResponse<null>,
        { status: 404 }
      )
    }

    if (auth.user.role === 'farmer') {
      const profile = await getFarmerProfileByUserId(auth.user.userId)
      const ownsListing = profile.data
        ? await Promise.all(
            (found.data.items || []).map(async (item) => {
              const listing = await getListingById(item.produce_listing_id)
              return listing.data?.farmer_profile_id === profile.data?.id
            })
          )
        : []
      if (!profile.data || !ownsListing.some(Boolean)) {
        return NextResponse.json(
          { success: false, error: 'Order not found or not linked to this farmer' } satisfies ApiResponse<null>,
          { status: 404 }
        )
      }
      if (!['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(body.status)) {
        return NextResponse.json(
          { success: false, error: 'Invalid farmer order status' } satisfies ApiResponse<null>,
          { status: 403 }
        )
      }
    } else if (!hasPermission(auth.user.role, 'orders:update:any')) {
      const profile = await getBuyerProfileByUserId(auth.user.userId)
      if (!profile.data || profile.data.id !== found.data.buyer_profile_id) {
        return NextResponse.json(
          { success: false, error: 'Order not found or not owned by this buyer' } satisfies ApiResponse<null>,
          { status: 404 }
        )
      }
      if (body.status !== 'cancelled') {
        return NextResponse.json(
          { success: false, error: 'Buyers can only cancel their own orders' } satisfies ApiResponse<null>,
          { status: 403 }
        )
      }
    }

    const updated = await updateOrderStatus(id, body.status)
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
