import { NextResponse } from 'next/server'
import { listConversationMessages } from '@/lib/commerce-repository'
import { requirePermission } from '@/lib/permissions'
import type { ApiResponse } from '@/types'

export async function GET(request: Request) {
  const auth = requirePermission(request, 'messages:use')
  if (auth.response) return auth.response
  const conversationId = Number(new URL(request.url).searchParams.get('conversation_id'))
  if (!Number.isInteger(conversationId) || conversationId <= 0) {
    return NextResponse.json(
      { success: false, error: 'Valid conversation_id is required' } satisfies ApiResponse<null>,
      { status: 400 }
    )
  }

  const encoder = new TextEncoder()
  let timer: ReturnType<typeof setInterval> | undefined
  let lastSignature = ''
  const stream = new ReadableStream({
    start(controller) {
      const push = async () => {
        const result = await listConversationMessages(conversationId, auth.user.userId)
        if (result.data === null) {
          controller.enqueue(encoder.encode(`event: error\ndata: ${JSON.stringify({ error: 'Conversation forbidden' })}\n\n`))
          clearInterval(timer)
          controller.close()
          return
        }
        const signature = JSON.stringify(result.data)
        if (signature !== lastSignature) {
          lastSignature = signature
          controller.enqueue(encoder.encode(`event: messages\ndata: ${JSON.stringify(result.data)}\n\n`))
        }
      }
      void push()
      timer = setInterval(() => void push(), 2000)
    },
    cancel() {
      if (timer) clearInterval(timer)
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
