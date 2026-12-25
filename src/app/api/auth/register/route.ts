import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { generateToken } from '@/lib/auth'
import { DEMO_USERS } from '@/lib/mock-data'
import type { User, UserRole, ApiResponse } from '@/types'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[+\d][\d\s-]{6,}$/

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, first_name, last_name, phone, role, organization, location } = body

    if (!email || !password || !first_name || !last_name || !role) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Missing required fields',
      }
      return NextResponse.json(response, { status: 400 })
    }

    if (!EMAIL_RE.test(String(email))) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Enter a valid email address',
      }
      return NextResponse.json(response, { status: 400 })
    }

    if (String(password).length < 8) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Password must be at least 8 characters',
      }
      return NextResponse.json(response, { status: 400 })
    }

    if (phone && !PHONE_RE.test(String(phone).trim())) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Enter a valid phone number, e.g. +256 772 123 456',
      }
      return NextResponse.json(response, { status: 400 })
    }

    // Self-registration is limited to farmers and buyers —
    // NGO and admin accounts are provisioned by an administrator.
    const validRole: UserRole = role === 'buyer' ? 'buyer' : 'farmer'
    if (role !== 'farmer' && role !== 'buyer') {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Only farmer and buyer accounts can self-register',
      }
      return NextResponse.json(response, { status: 403 })
    }

    const existing = DEMO_USERS.find((u) => u.email.toLowerCase() === String(email).toLowerCase())
    if (existing) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'An account with this email already exists',
      }
      return NextResponse.json(response, { status: 409 })
    }

    const password_hash = await bcrypt.hash(String(password), 10)

    const newUser: User = {
      id: DEMO_USERS.length + 1,
      email: String(email).toLowerCase(),
      password_hash,
      first_name: String(first_name),
      last_name: String(last_name),
      phone: phone ? String(phone).trim() : undefined,
      role: validRole,
      organization: validRole === 'buyer' ? organization || undefined : undefined,
      location: location ? String(location) : undefined,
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
