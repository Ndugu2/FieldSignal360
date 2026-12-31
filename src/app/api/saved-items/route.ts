import { NextResponse } from 'next/server'
import { listSavedItems, removeSavedItem, saveItem } from '@/lib/commerce-repository'
import { requirePermission } from '@/lib/permissions'
import type { ApiResponse } from '@/types'

export async function GET(request: Request) {
  const auth = requirePermission(request, 'saved_items:manage:own')
  if (auth.response) return auth.response

  const result = await listSavedItems(auth.user.userId)
  return NextResponse.json(
    { success: true, data: result.data },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'saved_items:manage:own')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    const listingId = Number(body.produce_listing_id)
    if (!listingId) {
      return NextResponse.json(
        { success: false, error: 'produce_listing_id is required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const result = await saveItem(auth.user.userId, listingId)
    return NextResponse.json(
      { success: true, data: result.data, message: 'Listing saved' },
      { status: 201, headers: { 'X-Data-Source': result.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  const auth = requirePermission(request, 'saved_items:manage:own')
  if (auth.response) return auth.response

  const { searchParams } = new URL(request.url)
  const listingId = Number(searchParams.get('produce_listing_id'))
  if (!listingId) {
    return NextResponse.json(
      { success: false, error: 'produce_listing_id query parameter is required' } satisfies ApiResponse<null>,
      { status: 400 }
    )
  }

  const result = await removeSavedItem(auth.user.userId, listingId)
  return NextResponse.json(
    { success: true, data: { deleted: result.data } },
    { headers: { 'X-Data-Source': result.source } }
  )
}
