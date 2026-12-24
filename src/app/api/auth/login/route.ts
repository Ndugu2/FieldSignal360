import { NextResponse } from 'next/server'
import { generateToken } from '@/lib/auth'
import { DEMO_USERS } from '@/lib/mock-data'
import type { User, ApiResponse } from '@/types'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Email and password are required',
      }
      return NextResponse.json(response, { status: 400 })
    }

    const user = DEMO_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase())
    if (!user) {
      // Allow any email to demo as farmer if not matched? No, return clear message with demo hint
      const response: ApiResponse<null> = {
        success: false,
        error: 'Invalid credentials. Try farmer@example.com, buyer@example.com, ngo@example.com, or admin@example.com.',
      }
      return NextResponse.json(response, { status: 401 })
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    const { password_hash: _, ...userWithoutPassword } = user

    const response: ApiResponse<{ user: User; token: string }> = {
      success: true,
      data: { user: userWithoutPassword as User, token },
      message: 'Login successful',
    }
    return NextResponse.json(response)
  } catch {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Internal server error',
    }
    return NextResponse.json(response, { status: 500 })
  }
}
