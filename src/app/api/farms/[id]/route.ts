import { NextResponse } from 'next/server'
import { canAccessOwnedResource, requireAuth } from '@/lib/permissions'
import { deleteFarm, getFarmById, updateFarm } from '@/lib/repository'
import type { ApiResponse } from '@/types'

function parseId(raw: string): number | null {
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const { id: rawId } = await context.params
  const id = parseId(rawId)
  if (!id) {
    return NextResponse.json({ success: false, error: 'Invalid farm ID' }, { status: 400 })
  }

  const found = await getFarmById(id)
  if (!found.data) {
    return NextResponse.json({ success: false, error: 'Farm not found' }, { status: 404 })
  }

  if (!canAccessOwnedResource(auth.user, found.data.user_id, 'farms:read:any')) {
    return NextResponse.json(
      { success: false, error: 'Forbidden' } satisfies ApiResponse<null>,
      { status: 403 }
    )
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
    return NextResponse.json({ success: false, error: 'Invalid farm ID' }, { status: 400 })
  }

  const found = await getFarmById(id)
  if (!found.data) {
    return NextResponse.json({ success: false, error: 'Farm not found' }, { status: 404 })
  }

  if (!canAccessOwnedResource(auth.user, found.data.user_id, 'farms:write:any')) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const updated = await updateFarm(id, {
      name: body.name != null ? String(body.name) : undefined,
      description: body.description != null ? String(body.description) : undefined,
      location_id: body.location_id != null ? Number(body.location_id) : undefined,
      total_area_ha: body.total_area_ha != null ? Number(body.total_area_ha) : undefined,
      certification_info:
        body.certification_info != null ? String(body.certification_info) : undefined,
      image_url: body.image_url != null ? String(body.image_url) : undefined,
    })

    return NextResponse.json(
      { success: true, data: updated.data, message: 'Farm updated' },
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
    return NextResponse.json({ success: false, error: 'Invalid farm ID' }, { status: 400 })
  }

  const found = await getFarmById(id)
  if (!found.data) {
    return NextResponse.json({ success: false, error: 'Farm not found' }, { status: 404 })
  }

  if (!canAccessOwnedResource(auth.user, found.data.user_id, 'farms:write:any')) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  const deleted = await deleteFarm(id)
  return NextResponse.json(
    { success: true, data: { deleted: deleted.data }, message: 'Farm deleted' },
    { headers: { 'X-Data-Source': deleted.source } }
  )
}
