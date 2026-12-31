import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { generateToken, sanitizeUser } from '@/lib/auth'
import { findUserByEmail } from '@/lib/repository'
import type { User, ApiResponse } from '@/types'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const found = await findUserByEmail(String(email))
    const user = found.data
    if (!user || !user.password_hash) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' } satisfies ApiResponse<null>,
        { status: 401 }
      )
    }

    if (!user.is_verified) {
      return NextResponse.json(
        { success: false, error: 'Email verification required' } satisfies ApiResponse<null>,
        { status: 403 }
      )
    }

    const isValidPassword = await bcrypt.compare(String(password), user.password_hash)
    if (!isValidPassword) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' } satisfies ApiResponse<null>,
        { status: 401 }
      )
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    const response: ApiResponse<{ user: Omit<User, 'password_hash'>; token: string }> = {
      success: true,
      data: { user: sanitizeUser(user), token },
      message: 'Login successful',
    }
    return NextResponse.json(response, { headers: { 'X-Data-Source': found.source } })
  } catch (error) {
    console.error('[auth/login] Login failed:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
