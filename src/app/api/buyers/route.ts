import { NextResponse } from 'next/server'
import { hasPermission, requireAuth, requirePermission } from '@/lib/permissions'
import { listBuyerProfiles, upsertBuyerProfile } from '@/lib/repository'
import type { ApiResponse, BuyerProfile } from '@/types'

const BUSINESS_TYPES: readonly BuyerProfile['business_type'][] = [
  'retailer',
  'wholesaler',
  'restaurant',
  'individual',
  'processor',
]

export async function GET(request: Request) {
  const auth = requirePermission(request, 'buyers:read')
  if (auth.response) return auth.response

  const result = await listBuyerProfiles()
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
    const targetUserId = body.user_id != null ? Number(body.user_id) : auth.user.userId
    const isSelf = targetUserId === auth.user.userId
    const allowed =
      (isSelf && hasPermission(auth.user.role, 'buyers:write:own')) ||
      hasPermission(auth.user.role, 'buyers:write:any')

    if (!allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Forbidden: role '${auth.user.role}' cannot create or modify this buyer profile.`,
        } satisfies ApiResponse<null>,
        { status: 403 }
      )
    }

    const businessType: BuyerProfile['business_type'] = BUSINESS_TYPES.includes(body.business_type)
      ? body.business_type
      : 'wholesaler'

    const result = await upsertBuyerProfile({
      user_id: targetUserId,
      business_name: body.business_name ? String(body.business_name) : undefined,
      business_type: businessType,
      company_size: body.company_size ? String(body.company_size) : undefined,
      preferred_categories: body.preferred_categories ? String(body.preferred_categories) : undefined,
      bio: body.bio ? String(body.bio) : undefined,
      profile_image_url: body.profile_image_url ? String(body.profile_image_url) : undefined,
    })

    return NextResponse.json(
      { success: true, data: result.data, message: 'Buyer profile saved' },
      { status: 201, headers: { 'X-Data-Source': result.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
