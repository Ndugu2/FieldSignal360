import jwt from 'jsonwebtoken'
import type { User, UserRole } from '@/types'

const JWT_EXPIRES_IN = '7d'
export const AUTH_COOKIE_NAME = 'fs360_token'

export interface TokenPayload {
  userId: number
  email: string
  role: UserRole
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (secret) return secret
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is required in production')
  }
  return 'development-only-secret-change-before-production'
}

export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN })
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as TokenPayload
  } catch {
    return null
  }
}

export function getTokenFromRequest(request: Request): string | null {
  const authHeader = request.headers.get('authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.substring(7).trim()
    if (bearer) return bearer
  }

  const cookieHeader = request.headers.get('cookie')
  if (cookieHeader) {
    const parts = cookieHeader.split(';')
    for (const part of parts) {
      const [rawKey, ...rest] = part.trim().split('=')
      if (rawKey === AUTH_COOKIE_NAME) {
        const val = decodeURIComponent(rest.join('=').trim())
        if (val) return val
      }
    }
  }

  return null
}

export function stripPassword<T extends { password_hash?: string }>(user: T): Omit<T, 'password_hash'> {
  const { password_hash: _omitted, ...safe } = user
  void _omitted
  return safe
}

export function sanitizeUser(user: User): Omit<User, 'password_hash'> {
  return stripPassword(user)
}
