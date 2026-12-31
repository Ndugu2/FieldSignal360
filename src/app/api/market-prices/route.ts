import { NextResponse } from 'next/server'
import { createMarketPrice, listMarketPrices } from '@/lib/commerce-repository'
import { requirePermission } from '@/lib/permissions'
import type { ApiResponse } from '@/types'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const result = await listMarketPrices({
    crop: searchParams.get('crop') || undefined,
    district: searchParams.get('district') || undefined,
    category: searchParams.get('category') || undefined,
  })

  return NextResponse.json(
    { success: true, data: result.data },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'market_prices:create')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    const cropId = Number(body.crop_id)
    const price = Number(body.price_per_unit)

    if (!cropId || !Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'crop_id and positive price_per_unit are required',
        } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const created = await createMarketPrice({
      crop_id: cropId,
      location_id: body.location_id != null ? Number(body.location_id) : undefined,
      price_per_unit: price,
      unit: body.unit ? String(body.unit) : 'kg',
      price_date: body.price_date ? String(body.price_date) : undefined,
      source: body.source ? String(body.source) : undefined,
    })

    return NextResponse.json(
      { success: true, data: created.data, message: 'Market price recorded' },
      { status: 201, headers: { 'X-Data-Source': created.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
