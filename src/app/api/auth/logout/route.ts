import { NextResponse } from 'next/server'
import type { ApiResponse } from '@/types'

export async function POST() {
    // In a real application, you might want to invalidate the token
    // For now, we'll just return success
    // The client should remove the token from storage

    const response: ApiResponse<null> = {
      success: true,
      message: 'Logout successful'
    }
    return NextResponse.json(response)
}
