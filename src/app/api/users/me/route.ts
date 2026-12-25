import { NextResponse } from 'next/server'
import { sanitizeUser } from '@/lib/auth'
import { getPermissionsForRole, requireAuth } from '@/lib/permissions'
import {
  findUserById,
  getBuyerProfileByUserId,
  getFarmerProfileByUserId,
} from '@/lib/repository'
import type { ApiResponse } from '@/types'

export async function GET(request: Request) {
  const auth = requireAuth(request)
  if (auth.response) return auth.response

  const found = await findUserById(auth.user.userId)
  if (!found.data) {
    return NextResponse.json(
      { success: false, error: 'User not found' } satisfies ApiResponse<null>,
      { status: 404, headers: { 'X-Data-Source': found.source } }
    )
  }

  const user = found.data
  let farmer_profile = null
  let buyer_profile = null

  if (user.role === 'farmer') {
    const fp = await getFarmerProfileByUserId(user.id)
    farmer_profile = fp.data
  } else if (user.role === 'buyer') {
    const bp = await getBuyerProfileByUserId(user.id)
    buyer_profile = bp.data
  }

  return NextResponse.json(
    {
      success: true,
      data: {
        user: sanitizeUser(user),
        permissions: getPermissionsForRole(user.role),
        farmer_profile,
        buyer_profile,
      },
    },
    { headers: { 'X-Data-Source': found.source } }
  )
}
