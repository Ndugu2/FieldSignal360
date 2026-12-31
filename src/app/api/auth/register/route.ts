import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { generateToken, sanitizeUser } from '@/lib/auth'
import { createUser, findUserByEmail } from '@/lib/repository'
import { createEmailVerificationToken, sendVerificationEmail } from '@/lib/email'
import type { User, UserRole, ApiResponse } from '@/types'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[+\d][\d\s-]{6,}$/

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, first_name, last_name, phone, role, organization, organisation_id, location } = body

    if (!email || !password || !first_name || !last_name || !role) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Missing required fields',
      }
      return NextResponse.json(response, { status: 400 })
    }

    if (!EMAIL_RE.test(String(email))) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid email address' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    if (String(password).length < 8) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 8 characters' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    if (phone && !PHONE_RE.test(String(phone).trim())) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid phone number, e.g. +256 772 123 456' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    // Self-registration is limited to farmers and buyers —
    // NGO and admin accounts are provisioned by an administrator.
    if (role !== 'farmer' && role !== 'buyer') {
      return NextResponse.json(
        { success: false, error: 'Only farmer and buyer accounts can self-register' } satisfies ApiResponse<null>,
        { status: 403 }
      )
    }
    const validRole: UserRole = role

    const existing = await findUserByEmail(String(email))
    if (existing.data) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' } satisfies ApiResponse<null>,
        { status: 409 }
      )
    }

    const password_hash = await bcrypt.hash(String(password), 10)
    const created = await createUser({
      email: String(email),
      password_hash,
      first_name: String(first_name),
      last_name: String(last_name),
      phone: phone ? String(phone).trim() : undefined,
      role: validRole,
      organization: organization ? String(organization) : undefined,
      organisation_id: organisation_id ? Number(organisation_id) : undefined,
      location: location ? String(location) : undefined,
    })

    const token = generateToken({
      userId: created.data.id,
      email: created.data.email,
      role: created.data.role,
    })

    const verificationToken = createEmailVerificationToken({
      userId: created.data.id,
      email: created.data.email,
    })
    const baseUrl = process.env.APP_URL || 'http://localhost:3000'
    const verificationUrl = `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verificationToken)}`
    let emailDelivery: { sent: boolean; reason?: string }
    try {
      emailDelivery = await sendVerificationEmail(created.data.email, verificationUrl)
    } catch (error) {
      emailDelivery = {
        sent: false,
        reason: error instanceof Error ? error.message : 'Email delivery failed',
      }
    }

    const response: ApiResponse<{ user: Omit<User, 'password_hash'>; token: string }> = {
      success: true,
      data: { user: sanitizeUser(created.data), token },
      message: emailDelivery.sent
        ? 'User registered successfully. Verification email sent.'
        : 'User registered successfully. Verification email delivery is unavailable.',
    }
    return NextResponse.json({
      ...response,
      emailDelivery,
    }, {
      status: 201,
      headers: { 'X-Data-Source': created.source },
    })
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
