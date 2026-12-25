import { NextResponse } from 'next/server'
import type { User, ApiResponse } from '@/types'

// Mock database - in production, this would be a real database
const users: User[] = [
  {
    id: 1,
    email: 'farmer@example.com',
    first_name: 'John',
    last_name: 'Doe',
    phone: '+2348001234567',
    role: 'farmer',
    is_verified: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 2,
    email: 'buyer@example.com',
    first_name: 'Jane',
    last_name: 'Smith',
    phone: '+2348007654321',
    role: 'buyer',
    is_verified: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
]

export async function GET() {
  const response: ApiResponse<User[]> = {
    success: true,
    data: users
  }
  return NextResponse.json(response)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, first_name, last_name, phone, role } = body

    // Validate input
    if (!email || !first_name || !last_name || !role) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Missing required fields'
      }
      return NextResponse.json(response, { status: 400 })
    }

    // Check if user already exists
    if (users.find(u => u.email === email)) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'User already exists'
      }
      return NextResponse.json(response, { status: 409 })
    }

    // Create new user
    const newUser: User = {
      id: users.length + 1,
      email,
      first_name,
      last_name,
      phone,
      role,
      is_verified: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    users.push(newUser)

    const response: ApiResponse<User> = {
      success: true,
      data: newUser,
      message: 'User created successfully'
    }
    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Internal server error'
    }
    return NextResponse.json(response, { status: 500 })
  }
}
