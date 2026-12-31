import { NextResponse } from 'next/server'
import { verifyEmailVerificationToken } from '@/lib/email'
import { markUserVerified } from '@/lib/repository'
import type { ApiResponse } from '@/types'

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('token')
  const payload = token ? verifyEmailVerificationToken(token) : null
  if (!payload) {
    return NextResponse.json(
      { success: false, error: 'Invalid or expired verification token' } satisfies ApiResponse<null>,
      { status: 400 }
    )
  }
  const updated = await markUserVerified(payload.userId)
  if (!updated.data) {
    return NextResponse.json(
      { success: false, error: 'User not found' } satisfies ApiResponse<null>,
      { status: 404 }
    )
  }
  return NextResponse.json({
    success: true,
    data: { email: payload.email, is_verified: true },
    message: 'Email verified successfully',
  })
}
