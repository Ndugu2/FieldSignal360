import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { generateToken } from '@/lib/auth'
import { DEMO_USERS } from '@/lib/mock-data'
import type { User, UserRole, ApiResponse } from '@/types'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, first_name, last_name, phone, role, organization } = body

    if (!email || !password || !first_name || !last_name || !role) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Missing required fields',
      }
      return NextResponse.json(response, { status: 400 })
    }

    const password_hash = await bcrypt.hash(password, 10)

    const existing = DEMO_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase())
    if (existing) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'An account with this email already exists',
      }
      return NextResponse.json(response, { status: 409 })
    }

    const validRole: UserRole = ['farmer', 'buyer', 'ngo', 'admin'].includes(role) ? role : 'farmer'

    const newUser: User = {
      id: DEMO_USERS.length + 1,
      email,
      password_hash,
      first_name,
      last_name,
      phone,
      role: validRole,
      organization,
      is_verified: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    DEMO_USERS.push(newUser)

    const token = generateToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    })

    const { password_hash: _, ...userWithoutPassword } = newUser

    const response: ApiResponse<{ user: User; token: string }> = {
      success: true,
      data: { user: userWithoutPassword as User, token },
      message: 'User registered successfully',
    }
    return NextResponse.json(response, { status: 201 })
  } catch {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Internal server error',
    }
    return NextResponse.json(response, { status: 500 })
  }
}
