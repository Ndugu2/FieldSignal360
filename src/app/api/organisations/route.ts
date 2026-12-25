import { NextResponse } from 'next/server'
import { hasPermission, requirePermission } from '@/lib/permissions'
import { createOrganisation, listOrganisations } from '@/lib/repository'
import type { ApiResponse, OrganisationType } from '@/types'

const ORG_TYPES: readonly OrganisationType[] = [
  'ngo',
  'cooperative',
  'processor',
  'exporter',
  'government',
  'private',
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const orgType = searchParams.get('org_type') || undefined
  const result = await listOrganisations(orgType)
  return NextResponse.json(
    { success: true, data: result.data },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'organisations:create')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    if (!body.name || !String(body.name).trim()) {
      return NextResponse.json(
        { success: false, error: 'Organisation name is required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const orgType: OrganisationType = ORG_TYPES.includes(body.org_type) ? body.org_type : 'cooperative'
    const canVerify = hasPermission(auth.user.role, 'organisations:verify')

    const result = await createOrganisation({
      name: String(body.name),
      org_type: orgType,
      registration_number: body.registration_number ? String(body.registration_number) : undefined,
      location_id: body.location_id ? Number(body.location_id) : undefined,
      district: body.district ? String(body.district) : undefined,
      owner_user_id: auth.user.userId,
      contact_email: body.contact_email ? String(body.contact_email) : undefined,
      contact_phone: body.contact_phone ? String(body.contact_phone) : undefined,
      website: body.website ? String(body.website) : undefined,
      description: body.description ? String(body.description) : undefined,
      is_verified: canVerify ? Boolean(body.is_verified) : false,
    })

    return NextResponse.json(
      { success: true, data: result.data, message: 'Organisation created' },
      { status: 201, headers: { 'X-Data-Source': result.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
