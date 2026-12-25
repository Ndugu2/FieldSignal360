import { NextResponse } from 'next/server'
import { requirePermission } from '@/lib/permissions'
import { createCrop, listCropCategories, listCrops } from '@/lib/repository'
import type { ApiResponse } from '@/types'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category') || undefined
  const search = searchParams.get('search') || undefined
  const includeCategories = searchParams.get('include_categories') === 'true'

  const cropsRes = await listCrops({ category, search })
  if (includeCategories) {
    const catRes = await listCropCategories()
    return NextResponse.json(
      {
        success: true,
        data: {
          crops: cropsRes.data,
          categories: catRes.data,
        },
      },
      { headers: { 'X-Data-Source': cropsRes.source } }
    )
  }

  return NextResponse.json(
    { success: true, data: cropsRes.data },
    { headers: { 'X-Data-Source': cropsRes.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'crops:create')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    if (!body.name || !String(body.name).trim()) {
      return NextResponse.json(
        { success: false, error: 'Crop name is required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const result = await createCrop({
      name: String(body.name),
      category: body.category ? String(body.category) : undefined,
      category_id: body.category_id != null ? Number(body.category_id) : undefined,
      description: body.description ? String(body.description) : undefined,
      growing_season: body.growing_season ? String(body.growing_season) : undefined,
      typical_yield_per_ha:
        body.typical_yield_per_ha != null
          ? Number(body.typical_yield_per_ha)
          : body.typical_yield_per_hectare != null
            ? Number(body.typical_yield_per_hectare)
            : undefined,
      image_url: body.image_url ? String(body.image_url) : undefined,
    })

    return NextResponse.json(
      { success: true, data: result.data, message: 'Crop created' },
      { status: 201, headers: { 'X-Data-Source': result.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
