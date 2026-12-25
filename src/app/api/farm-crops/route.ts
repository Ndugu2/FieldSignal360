import { NextResponse } from 'next/server'
import { canAccessOwnedResource, requireAuth, requirePermission } from '@/lib/permissions'
import { createFarmCrop, getFarmById, listFarmCrops } from '@/lib/repository'
import type { ApiResponse, FarmCropStatus } from '@/types'

const VALID_STATUSES: readonly FarmCropStatus[] = [
  'planning',
  'planted',
  'growing',
  'ready_for_harvest',
  'harvested',
]

export async function GET(request: Request) {
  const auth = requirePermission(request, 'farm_crops:read')
  if (auth.response) return auth.response

  const { searchParams } = new URL(request.url)
  const farmIdParam = searchParams.get('farm_id')
  const farmId = farmIdParam ? Number(farmIdParam) : undefined

  const result = await listFarmCrops(farmId && Number.isFinite(farmId) ? farmId : undefined)
  return NextResponse.json(
    { success: true, data: result.data },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    const farmId = Number(body.farm_id)
    const cropId = Number(body.crop_id)

    if (!farmId || !cropId) {
      return NextResponse.json(
        { success: false, error: 'farm_id and crop_id are required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const farm = await getFarmById(farmId)
    if (!farm.data) {
      return NextResponse.json(
        { success: false, error: 'Farm not found' } satisfies ApiResponse<null>,
        { status: 404 }
      )
    }

    if (!canAccessOwnedResource(auth.user, farm.data.user_id, 'farm_crops:write:any')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: you do not own this farm.' } satisfies ApiResponse<null>,
        { status: 403 }
      )
    }

    const status: FarmCropStatus = VALID_STATUSES.includes(body.current_status)
      ? body.current_status
      : 'planted'

    const result = await createFarmCrop({
      farm_id: farmId,
      crop_id: cropId,
      variety: body.variety ? String(body.variety) : undefined,
      area_planted: body.area_planted != null ? Number(body.area_planted) : undefined,
      planting_date: body.planting_date ? String(body.planting_date) : undefined,
      expected_harvest_date: body.expected_harvest_date
        ? String(body.expected_harvest_date)
        : undefined,
      current_status: status,
      estimated_yield: body.estimated_yield != null ? Number(body.estimated_yield) : undefined,
    })

    return NextResponse.json(
      { success: true, data: result.data, message: 'Farm crop recorded' },
      { status: 201, headers: { 'X-Data-Source': result.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
