import { NextResponse } from 'next/server'
import { requirePermission } from '@/lib/permissions'
import { createLocation, listLocations } from '@/lib/repository'
import type { ApiResponse } from '@/types'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const region = searchParams.get('region') || undefined
  const result = await listLocations(region)
  return NextResponse.json(
    { success: true, data: result.data },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'locations:create')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    if (!body.district || !String(body.district).trim()) {
      return NextResponse.json(
        { success: false, error: 'District name is required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const result = await createLocation({
      country: body.country ? String(body.country) : 'Uganda',
      region: body.region ? String(body.region) : 'Eastern',
      district: String(body.district),
      address: body.address ? String(body.address) : undefined,
      latitude: body.latitude != null ? Number(body.latitude) : undefined,
      longitude: body.longitude != null ? Number(body.longitude) : undefined,
    })

    return NextResponse.json(
      { success: true, data: result.data, message: 'Location created' },
      { status: 201, headers: { 'X-Data-Source': result.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
