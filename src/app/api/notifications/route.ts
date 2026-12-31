import { NextResponse } from 'next/server'
import { createNotification, listNotifications } from '@/lib/commerce-repository'
import { requirePermission } from '@/lib/permissions'
import type { ApiResponse, NotificationType } from '@/types'

const VALID_TYPES: readonly NotificationType[] = [
  'order',
  'payment',
  'message',
  'price_alert',
  'system',
]

export async function GET(request: Request) {
  const auth = requirePermission(request, 'notifications:manage:own')
  if (auth.response) return auth.response

  const result = await listNotifications(auth.user.userId)
  return NextResponse.json(
    { success: true, data: result.data },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'notifications:manage:own')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    if (!body.title || !body.message) {
      return NextResponse.json(
        { success: false, error: 'title and message are required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const type: NotificationType = VALID_TYPES.includes(body.type) ? body.type : 'system'
    const targetUserId =
      auth.user.role === 'admin' && body.user_id != null
        ? Number(body.user_id)
        : auth.user.userId

    const created = await createNotification({
      user_id: targetUserId,
      title: String(body.title),
      message: String(body.message),
      type,
      href: body.href ? String(body.href) : undefined,
    })

    return NextResponse.json(
      { success: true, data: created.data },
      { status: 201, headers: { 'X-Data-Source': created.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
