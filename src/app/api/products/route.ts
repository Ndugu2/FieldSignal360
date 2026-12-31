import { NextResponse } from 'next/server'
import { createListing, listListings, updateListing } from '@/lib/repository'
import { requirePermission } from '@/lib/permissions'
import type { ApiResponse } from '@/types'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const result = await listListings({
    category: searchParams.get('category') || undefined,
    district: searchParams.get('district') || undefined,
    search: searchParams.get('search') || undefined,
  })

  return NextResponse.json(
    { success: true, data: result.data },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'listings:create')
  if (auth.response) return auth.response
  try {
    const body = await request.json()
    const title = body.title || body.product_name
    const available_quantity = Number(body.available_quantity ?? body.quantity)
    const price_per_unit = Number(body.price_per_unit ?? body.price)

    if (!title || !available_quantity || !price_per_unit) {
      return NextResponse.json(
        {
          success: false,
          error: 'Crop name, quantity, and price per unit are required',
        } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const result = await createListing({
      farmer_profile_id: Number(body.farmer_profile_id ?? body.farmer_id ?? 1),
      farm_crop_id: Number(body.farm_crop_id ?? 1),
      title: String(title),
      category: body.category ? String(body.category) : undefined,
      farmer_name: body.farmer_name || 'John Okello',
      district: body.district || body.location || 'Mbale',
      description: body.description || '',
      available_quantity,
      unit: body.unit || 'kg',
      price_per_unit,
      min_order_quantity: Number(body.min_order_quantity ?? 10),
      is_negotiable: body.is_negotiable ?? body.negotiable ?? true,
      harvest_date: body.harvest_date || new Date().toISOString().split('T')[0],
      quality_grade: body.quality_grade || 'A',
      farming_method: body.farming_method === 'Organic' ? 'Organic' : 'Conventional',
      is_method_verified: Boolean(body.is_method_verified ?? false),
      product_form:
        body.product_form === 'Dried' || body.product_form === 'Processed'
          ? body.product_form
          : 'Fresh',
      images: Array.isArray(body.images) ? body.images : undefined,
    })

    return NextResponse.json(
      { success: true, data: result.data, message: 'Listing published successfully' },
      { status: 201, headers: { 'X-Data-Source': result.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  const auth = requirePermission(request, 'listings:verify')
  if (auth.response) return auth.response
  try {
    const body = await request.json()
    const { id, is_method_verified } = body
    const updated = await updateListing(Number(id), {
      is_method_verified: typeof is_method_verified === 'boolean' ? is_method_verified : undefined,
    })
    if (!updated.data) {
      return NextResponse.json({ success: false, error: 'Listing not found' }, { status: 404 })
    }
    return NextResponse.json(
      { success: true, data: updated.data },
      { headers: { 'X-Data-Source': updated.source } }
    )
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
