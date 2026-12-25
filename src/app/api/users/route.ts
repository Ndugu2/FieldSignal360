import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { sanitizeUser } from '@/lib/auth'
import { requirePermission } from '@/lib/permissions'
import { createUser, findUserByEmail, listUsers } from '@/lib/repository'
import type { ApiResponse, UserRole } from '@/types'

const VALID_ROLES: readonly UserRole[] = ['farmer', 'buyer', 'ngo', 'admin']

export async function GET(request: Request) {
  const auth = requirePermission(request, 'users:read:any')
  if (auth.response) return auth.response

  const result = await listUsers()
  return NextResponse.json(
    {
      success: true,
      data: result.data.map(sanitizeUser),
    },
    { headers: { 'X-Data-Source': result.source } }
  )
}

export async function POST(request: Request) {
  const auth = requirePermission(request, 'users:read:any')
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    const { email, password, first_name, last_name, phone, role, organization, organisation_id } = body

    if (!email || !first_name || !last_name || !role) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    if (!VALID_ROLES.includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role' } satisfies ApiResponse<null>,
        { status: 400 }
      )
    }

    const existing = await findUserByEmail(String(email))
    if (existing.data) {
      return NextResponse.json(
        { success: false, error: 'User already exists' } satisfies ApiResponse<null>,
        { status: 409 }
      )
    }

    const rawPassword = password ? String(password) : 'TempPass123!'
    const password_hash = await bcrypt.hash(rawPassword, 10)
    const created = await createUser({
      email: String(email),
      password_hash,
      first_name: String(first_name),
      last_name: String(last_name),
      phone: phone ? String(phone) : undefined,
      role,
      organization: organization ? String(organization) : undefined,
      organisation_id: organisation_id ? Number(organisation_id) : undefined,
    })

    return NextResponse.json(
      {
        success: true,
        data: sanitizeUser(created.data),
        message: 'User created successfully',
      },
      { status: 201, headers: { 'X-Data-Source': created.source } }
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<null>,
      { status: 500 }
    )
  }
}
