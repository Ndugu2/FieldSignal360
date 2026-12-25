import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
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
    if (!user || !user.password_hash) {
      const response: ApiResponse<null> = {
        success: false,
        error:
          'Invalid credentials. Demo accounts: farmer@example.com, buyer@example.com, ngo@example.com, or admin@example.com (password: password123).',
      }
      return NextResponse.json(response, { status: 401 })
    }

    const isValidPassword = await bcrypt.compare(String(password), user.password_hash)
    if (!isValidPassword) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Invalid email or password. (Demo password is password123)',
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
