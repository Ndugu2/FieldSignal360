import { NextResponse } from 'next/server'
import { hasPermission, requireAuth } from '@/lib/permissions'
import { createFarm, listFarms, listLocations } from '@/lib/repository'
import type { ApiResponse } from '@/types'

export async function GET(request: Request) {
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const canReadAll = hasPermission(auth.user.role, 'farms:read:any')
  const canReadOwn = hasPermission(auth.user.role, 'farms:read:own')

  if (!canReadAll && !canReadOwn) {
    return NextResponse.json(
      { success: false, error: `Forbidden: role '${auth.user.role}' cannot list farms.` } satisfies ApiResponse<null>,
      { status: 403 }
    )
  }

  const result = await listFarms(canReadAll ? undefined : auth.user.userId)
  return NextResponse.json(
    { success: true, data: result.data },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const canWrite =
    hasPermission(auth.user.role, 'farms:write:own') ||
    hasPermission(auth.user.role, 'farms:write:any')

  if (!canWrite) {
    return NextResponse.json(
      { success: false, error: `Forbidden: role '${auth.user.role}' cannot create farms.` } satisfies ApiResponse<null>,
      { status: 403 }
    )
  }

  try {
    const body = await request.json()
    if (!body.name || !String(body.name).trim()) {
      return NextResponse.json(
        { success: false, error: 'Farm name is required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    let locationId = body.location_id != null ? Number(body.location_id) : 0
    if (!locationId && body.district) {
      const locs = await listLocations()
      const found = locs.data.find(
        (l) => l.district.toLowerCase() === String(body.district).toLowerCase()
      )
      if (found) locationId = found.id
    }
    if (!locationId) {
      return NextResponse.json(
        { success: false, error: 'A valid location_id or district is required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const ownerUserId =
      hasPermission(auth.user.role, 'farms:write:any') && body.user_id != null
        ? Number(body.user_id)
        : auth.user.userId

    const result = await createFarm({
      user_id: ownerUserId,
      location_id: locationId,
      name: String(body.name),
      description: body.description ? String(body.description) : undefined,
      total_area_ha: body.total_area_ha != null ? Number(body.total_area_ha) : undefined,
      certification_info: body.certification_info ? String(body.certification_info) : undefined,
      image_url: body.image_url ? String(body.image_url) : undefined,
    })

    return NextResponse.json(
      { success: true, data: result.data, message: 'Farm created' },
      { status: 201, headers: { 'X-Data-Source': result.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
