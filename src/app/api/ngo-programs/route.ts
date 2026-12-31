import { NextResponse } from 'next/server'
import { createNgoProgram, listNgoPrograms } from '@/lib/commerce-repository'
import { requirePermission } from '@/lib/permissions'
import type { ApiResponse, NgoProgramCategory, NgoProgramStatus } from '@/types'

const VALID_CATEGORIES: readonly NgoProgramCategory[] = [
  'training',
  'seeds',
  'market_access',
  'climate',
  'other',
]
const VALID_STATUSES: readonly NgoProgramStatus[] = ['planning', 'active', 'completed', 'paused']

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status') || undefined
  const result = await listNgoPrograms(status)
  return NextResponse.json(
    { success: true, data: result.data },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'ngo_programs:write')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    if (!body.name || !String(body.name).trim()) {
      return NextResponse.json(
        { success: false, error: 'Program name is required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const category: NgoProgramCategory = VALID_CATEGORIES.includes(body.category)
      ? body.category
      : 'training'
    const status: NgoProgramStatus = VALID_STATUSES.includes(body.status) ? body.status : 'active'

    const created = await createNgoProgram({
      manager_user_id: auth.user.userId,
      location_id: body.location_id != null ? Number(body.location_id) : undefined,
      district: body.district ? String(body.district) : undefined,
      name: String(body.name),
      category,
      farmers_reached: body.farmers_reached != null ? Number(body.farmers_reached) : 0,
      progress_pct: body.progress_pct != null ? Number(body.progress_pct) : 0,
      impact_value_ugx: body.impact_value_ugx != null ? Number(body.impact_value_ugx) : 0,
      status,
    })

    return NextResponse.json(
      { success: true, data: created.data, message: 'NGO program created' },
      { status: 201, headers: { 'X-Data-Source': created.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
