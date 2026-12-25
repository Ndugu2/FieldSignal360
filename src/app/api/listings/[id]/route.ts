import { NextResponse } from 'next/server'
import { canAccessOwnedResource, hasPermission, requireAuth } from '@/lib/permissions'
import { deleteListing, getListingById, updateListing } from '@/lib/repository'
import type { ApiResponse } from '@/types'

function parseId(raw: string): number | null {
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params
  const id = parseId(rawId)
  if (!id) {
    return NextResponse.json({ success: false, error: 'Invalid listing ID' }, { status: 400 })
  }

  const found = await getListingById(id, true)
  if (!found.data) {
    return NextResponse.json({ success: false, error: 'Listing not found' }, { status: 404 })
  }

  return NextResponse.json(
    { success: true, data: found.data },
    { headers: { 'X-Data-Source': found.source } }
  )
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const { id: rawId } = await context.params
  const id = parseId(rawId)
  if (!id) {
    return NextResponse.json({ success: false, error: 'Invalid listing ID' }, { status: 400 })
  }

  const existing = await getListingById(id)
  if (!existing.data) {
    return NextResponse.json({ success: false, error: 'Listing not found' }, { status: 404 })
  }

  const ownerUserId = existing.data.owner_user_id ?? -1
  if (!canAccessOwnedResource(auth.user, ownerUserId, 'listings:update:any')) {
    return NextResponse.json(
      { success: false, error: 'Forbidden: you do not own this listing.' } satisfies ApiResponse<null>,
      { status: 403 }
    )
  }

  try {
    const body = await request.json()
    const canVerify = hasPermission(auth.user.role, 'listings:verify')

    if (typeof body.is_method_verified === 'boolean' && !canVerify) {
      return NextResponse.json(
        {
          success: false,
          error: 'Forbidden: only administrators can verify farming methods.',
        } satisfies ApiResponse<null>,
        { status: 403 }
      )
    }

    const updated = await updateListing(id, {
      title: body.title != null ? String(body.title) : undefined,
      description: body.description != null ? String(body.description) : undefined,
      available_quantity:
        body.available_quantity != null ? Number(body.available_quantity) : undefined,
      unit: body.unit != null ? String(body.unit) : undefined,
      price_per_unit: body.price_per_unit != null ? Number(body.price_per_unit) : undefined,
      min_order_quantity:
        body.min_order_quantity != null ? Number(body.min_order_quantity) : undefined,
      is_negotiable: typeof body.is_negotiable === 'boolean' ? body.is_negotiable : undefined,
      harvest_date: body.harvest_date != null ? String(body.harvest_date) : undefined,
      quality_grade: body.quality_grade != null ? String(body.quality_grade) : undefined,
      product_form:
        body.product_form === 'Fresh' ||
        body.product_form === 'Dried' ||
        body.product_form === 'Processed'
          ? body.product_form
          : undefined,
      farming_method:
        body.farming_method === 'Organic' || body.farming_method === 'Conventional'
          ? body.farming_method
          : undefined,
      is_method_verified:
        canVerify && typeof body.is_method_verified === 'boolean'
          ? body.is_method_verified
          : undefined,
      is_active: typeof body.is_active === 'boolean' ? body.is_active : undefined,
      district: body.district != null ? String(body.district) : undefined,
      location_id: body.location_id != null ? Number(body.location_id) : undefined,
    })

    return NextResponse.json(
      { success: true, data: updated.data, message: 'Listing updated' },
      { headers: { 'X-Data-Source': updated.source } }
    )
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const { id: rawId } = await context.params
  const id = parseId(rawId)
  if (!id) {
    return NextResponse.json({ success: false, error: 'Invalid listing ID' }, { status: 400 })
  }

  const existing = await getListingById(id)
  if (!existing.data) {
    return NextResponse.json({ success: false, error: 'Listing not found' }, { status: 404 })
  }

  const ownerUserId = existing.data.owner_user_id ?? -1
  if (!canAccessOwnedResource(auth.user, ownerUserId, 'listings:delete:any')) {
    return NextResponse.json(
      { success: false, error: 'Forbidden: you do not own this listing.' } satisfies ApiResponse<null>,
      { status: 403 }
    )
  }

  const deleted = await deleteListing(id)
  return NextResponse.json(
    { success: true, data: { deleted: deleted.data }, message: 'Listing deleted' },
    { headers: { 'X-Data-Source': deleted.source } }
  )
}
