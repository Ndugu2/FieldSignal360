import { NextResponse } from 'next/server'
import { getTokenFromRequest, verifyToken, type TokenPayload } from '@/lib/auth'
import type { ApiResponse, UserRole } from '@/types'

export type Permission =
  | 'users:read:self'
  | 'users:read:any'
  | 'farmers:read'
  | 'farmers:write:own'
  | 'farmers:write:any'
  | 'buyers:read'
  | 'buyers:write:own'
  | 'buyers:write:any'
  | 'organisations:read'
  | 'organisations:create'
  | 'organisations:verify'
  | 'farms:read:own'
  | 'farms:read:any'
  | 'farms:write:own'
  | 'farms:write:any'
  | 'crops:read'
  | 'crops:create'
  | 'farm_crops:read'
  | 'farm_crops:write:own'
  | 'farm_crops:write:any'
  | 'locations:read'
  | 'locations:create'
  | 'listings:read'
  | 'listings:create'
  | 'listings:update:own'
  | 'listings:update:any'
  | 'listings:delete:own'
  | 'listings:delete:any'
  | 'listings:verify'

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  farmer: [
    'users:read:self',
    'farmers:read',
    'farmers:write:own',
    'organisations:read',
    'organisations:create',
    'farms:read:own',
    'farms:write:own',
    'crops:read',
    'farm_crops:read',
    'farm_crops:write:own',
    'locations:read',
    'listings:read',
    'listings:create',
    'listings:update:own',
    'listings:delete:own',
  ],
  buyer: [
    'users:read:self',
    'farmers:read',
    'buyers:read',
    'buyers:write:own',
    'organisations:read',
    'organisations:create',
    'crops:read',
    'locations:read',
    'listings:read',
  ],
  ngo: [
    'users:read:self',
    'farmers:read',
    'buyers:read',
    'organisations:read',
    'organisations:create',
    'farms:read:any',
    'crops:read',
    'crops:create',
    'farm_crops:read',
    'locations:read',
    'listings:read',
  ],
  admin: [
    'users:read:self',
    'users:read:any',
    'farmers:read',
    'farmers:write:own',
    'farmers:write:any',
    'buyers:read',
    'buyers:write:own',
    'buyers:write:any',
    'organisations:read',
    'organisations:create',
    'organisations:verify',
    'farms:read:own',
    'farms:read:any',
    'farms:write:own',
    'farms:write:any',
    'crops:read',
    'crops:create',
    'farm_crops:read',
    'farm_crops:write:own',
    'farm_crops:write:any',
    'locations:read',
    'locations:create',
    'listings:read',
    'listings:create',
    'listings:update:own',
    'listings:update:any',
    'listings:delete:own',
    'listings:delete:any',
    'listings:verify',
  ],
}

export function getPermissionsForRole(role: UserRole): readonly Permission[] {
  return ROLE_PERMISSIONS[role] || []
}

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return getPermissionsForRole(role).includes(permission)
}

export function getAuthenticatedUser(request: Request): TokenPayload | null {
  const token = getTokenFromRequest(request)
  if (!token) return null
  return verifyToken(token)
}

export function requireAuth(
  request: Request
): { user: TokenPayload; response?: undefined } | { user?: undefined; response: NextResponse<ApiResponse<null>> } {
  const user = getAuthenticatedUser(request)
  if (!user) {
    return {
      response: NextResponse.json(
        { success: false, error: 'Authentication required. Provide a valid Bearer token.' },
        { status: 401 }
      ),
    }
  }
  return { user }
}

export function requirePermission(
  request: Request,
  permission: Permission
): { user: TokenPayload; response?: undefined } | { user?: undefined; response: NextResponse<ApiResponse<null>> } {
  const auth = requireAuth(request)
  if (auth.response) return auth

  if (!hasPermission(auth.user.role, permission)) {
    return {
      response: NextResponse.json(
        {
          success: false,
          error: `Forbidden: role '${auth.user.role}' lacks '${permission}' permission.`,
        },
        { status: 403 }
      ),
    }
  }

  return auth
}

export function canAccessOwnedResource(
  user: TokenPayload,
  ownerUserId: number,
  anyPermission: Permission
): boolean {
  return user.userId === ownerUserId || hasPermission(user.role, anyPermission)
}
