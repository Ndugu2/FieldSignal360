import { NextResponse } from 'next/server'
import { markNotificationRead } from '@/lib/commerce-repository'
import { requirePermission } from '@/lib/permissions'
import type { ApiResponse } from '@/types'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requirePermission(request, 'notifications:manage:own')
  if (auth.response) return auth.response

  const { id: rawId } = await context.params
  const id = Number(rawId)
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json(
      { success: false, error: 'Invalid notification ID' } satisfies ApiResponse<null>,
      { status: 400 }
    )
  }

  const updated = await markNotificationRead(auth.user.userId, id)
  if (!updated.data) {
    return NextResponse.json(
      { success: false, error: 'Notification not found' } satisfies ApiResponse<null>,
      { status: 404, headers: { 'X-Data-Source': updated.source } }
    )
  }

  return NextResponse.json(
    { success: true, data: updated.data },
    { headers: { 'X-Data-Source': updated.source } }
  )
}
