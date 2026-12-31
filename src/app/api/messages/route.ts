import { NextResponse } from 'next/server'
import {
  listConversationMessages,
  listUserConversations,
  sendMessage,
} from '@/lib/commerce-repository'
import { requirePermission } from '@/lib/permissions'
import type { ApiResponse } from '@/types'

export async function GET(request: Request) {
  const auth = requirePermission(request, 'messages:use')
  if (auth.response) return auth.response

  const { searchParams } = new URL(request.url)
  const convIdParam = searchParams.get('conversation_id')

  if (convIdParam) {
    const convId = Number(convIdParam)
    if (!Number.isInteger(convId) || convId <= 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid conversation_id' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }
    const msgs = await listConversationMessages(convId, auth.user.userId)
    if (msgs.data === null) {
      return NextResponse.json(
        { success: false, error: 'Conversation not found or forbidden' } satisfies ApiResponse<null>,
        { status: 404, headers: { 'X-Data-Source': msgs.source } }
      )
    }
    return NextResponse.json(
      { success: true, data: msgs.data },
      { headers: { 'X-Data-Source': msgs.source } }
    )
  }

  const convs = await listUserConversations(auth.user.userId)
  return NextResponse.json(
    { success: true, data: convs.data },
    { headers: { 'X-Data-Source': convs.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'messages:use')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    const message = String(body.message || '').trim()
    const recipientId = Number(body.recipient_id || 0)
    const conversationId = body.conversation_id != null ? Number(body.conversation_id) : undefined

    if (!message || (!recipientId && !conversationId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'message and recipient_id (or conversation_id) are required',
        } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const created = await sendMessage({
      sender_id: auth.user.userId,
      recipient_id: recipientId,
      conversation_id: conversationId,
      produce_listing_id:
        body.produce_listing_id != null ? Number(body.produce_listing_id) : undefined,
      message,
    })

    return NextResponse.json(
      { success: true, data: created.data, message: 'Message sent' },
      { status: 201, headers: { 'X-Data-Source': created.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
