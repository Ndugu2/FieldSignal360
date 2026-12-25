import { NextResponse } from 'next/server'
import { hasPermission, requireAuth } from '@/lib/permissions'
import { listFarmerProfiles, upsertFarmerProfile } from '@/lib/repository'
import type { ApiResponse } from '@/types'

export async function GET() {
  const result = await listFarmerProfiles()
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
      (isSelf && hasPermission(auth.user.role, 'farmers:write:own')) ||
      hasPermission(auth.user.role, 'farmers:write:any')

    if (!allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Forbidden: role '${auth.user.role}' cannot create or modify this farmer profile.`,
        } satisfies ApiResponse<null>,
        { status: 403 }
      )
    }

    const result = await upsertFarmerProfile({
      user_id: targetUserId,
      business_name: body.business_name ? String(body.business_name) : undefined,
      years_of_experience:
        body.years_of_experience != null ? Number(body.years_of_experience) : undefined,
      farming_methods: body.farming_methods ? String(body.farming_methods) : undefined,
      certifications: body.certifications ? String(body.certifications) : undefined,
      bio: body.bio ? String(body.bio) : undefined,
      profile_image_url: body.profile_image_url ? String(body.profile_image_url) : undefined,
    })

    return NextResponse.json(
      { success: true, data: result.data, message: 'Farmer profile saved' },
      { status: 201, headers: { 'X-Data-Source': result.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
