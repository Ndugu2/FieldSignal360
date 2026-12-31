import { NextResponse } from 'next/server'
import { AUTH_COOKIE_NAME } from '@/lib/auth'
import type { ApiResponse } from '@/types'

export async function POST() {
    // In a real application, you might want to invalidate the token
    // For now, we'll just return success
    // The client should remove the token from storage

    const response: ApiResponse<null> = {
      success: true,
      message: 'Logout successful'
    }
    const res = NextResponse.json(response)
    res.cookies.set(AUTH_COOKIE_NAME, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(0),
    })
    return res
}
