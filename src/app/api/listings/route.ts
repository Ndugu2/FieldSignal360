import { NextResponse } from 'next/server'
import { hasPermission, requirePermission } from '@/lib/permissions'
import {
  createListing,
  findUserById,
  getFarmerProfileByUserId,
  listListings,
  upsertFarmerProfile,
} from '@/lib/repository'
import type { ApiResponse } from '@/types'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const minPriceRaw = searchParams.get('min_price')
  const maxPriceRaw = searchParams.get('max_price')

  const result = await listListings({
    category: searchParams.get('category') || undefined,
    district: searchParams.get('district') || undefined,
    search: searchParams.get('search') || undefined,
    product_form: searchParams.get('product_form') || undefined,
    farming_method: searchParams.get('farming_method') || undefined,
    min_price: minPriceRaw != null ? Number(minPriceRaw) : undefined,
    max_price: maxPriceRaw != null ? Number(maxPriceRaw) : undefined,
    include_inactive: searchParams.get('include_inactive') === 'true',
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
    const unit = body.unit ? String(body.unit) : 'kg'

    if (!title || !Number.isFinite(available_quantity) || available_quantity <= 0 || !Number.isFinite(price_per_unit) || price_per_unit <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'title, positive available_quantity, and positive price_per_unit are required',
        } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    // Ensure the authenticated user has a farmer_profile_id
    let farmerProfileId = body.farmer_profile_id != null ? Number(body.farmer_profile_id) : 0
    if (!farmerProfileId) {
      const existingFp = await getFarmerProfileByUserId(auth.user.userId)
      if (existingFp.data) {
        farmerProfileId = existingFp.data.id
      } else {
        const createdFp = await upsertFarmerProfile({ user_id: auth.user.userId })
        farmerProfileId = createdFp.data.id
      }
    }

    const userRes = await findUserById(auth.user.userId)
    const farmerName = userRes.data
      ? `${userRes.data.first_name} ${userRes.data.last_name}`
      : body.farmer_name

    const canVerify = hasPermission(auth.user.role, 'listings:verify')

    const created = await createListing({
      farmer_profile_id: farmerProfileId,
      farm_crop_id: body.farm_crop_id != null ? Number(body.farm_crop_id) : undefined,
      location_id: body.location_id != null ? Number(body.location_id) : undefined,
      district: body.district || body.location || 'Mbale',
      farmer_name: farmerName,
      category: body.category ? String(body.category) : undefined,
      title: String(title),
      description: body.description ? String(body.description) : undefined,
      available_quantity,
      unit,
      price_per_unit,
      min_order_quantity: body.min_order_quantity != null ? Number(body.min_order_quantity) : 10,
      is_negotiable: body.is_negotiable ?? body.negotiable ?? true,
      harvest_date: body.harvest_date ? String(body.harvest_date) : undefined,
      quality_grade: body.quality_grade ? String(body.quality_grade) : 'A',
      farming_method: body.farming_method === 'Organic' ? 'Organic' : 'Conventional',
      is_method_verified: canVerify ? Boolean(body.is_method_verified) : false,
      product_form:
        body.product_form === 'Dried' || body.product_form === 'Processed'
          ? body.product_form
          : 'Fresh',
      images: Array.isArray(body.images) ? body.images : undefined,
    })

    return NextResponse.json(
      { success: true, data: created.data, message: 'Listing published successfully' },
      { status: 201, headers: { 'X-Data-Source': created.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
