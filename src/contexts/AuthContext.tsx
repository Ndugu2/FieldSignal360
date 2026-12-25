"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'
import type { User, UserRole } from '@/types'

interface RegisterData {
  email: string
  password: string
  first_name: string
  last_name: string
  phone?: string
  role: string
  organization?: string
  location?: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string, rememberMe?: boolean) => Promise<User>
  register: (data: RegisterData) => Promise<User>
  logout: () => void
  switchDemoRole: (role: UserRole) => void
  updateProfile: (patch: Partial<User>) => void
  isAuthenticated: boolean
  isLoading: boolean
}

function isJwtExpired(token: string): boolean {
  // Demo tokens are not JWTs — treat them as valid for the session
  if (token === "demo-session-token" || token.split(".").length !== 3) return false
  try {
    const payload = JSON.parse(atob(token.split(".")[1])) as { exp?: number }
    if (!payload.exp) return false
    return payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

const DEMO_FALLBACK_USERS: Record<UserRole, User> = {
  farmer: {
    id: 1,
    email: 'farmer@example.com',
    first_name: 'John',
    last_name: 'Okello',
    phone: '+256 772 123 456',
    role: 'farmer',
    location: 'Jinja',
    is_verified: true,
    created_at: '2025-01-10T08:00:00.000Z',
    updated_at: '2025-01-10T08:00:00.000Z',
  },
  buyer: {
    id: 2,
    email: 'buyer@example.com',
    first_name: 'Mary',
    last_name: 'Wanyama',
    phone: '+256 701 765 432',
    role: 'buyer',
    location: 'Kampala',
    is_verified: true,
    created_at: '2025-01-12T08:00:00.000Z',
    updated_at: '2025-01-12T08:00:00.000Z',
  },
  ngo: {
    id: 3,
    email: 'ngo@example.com',
    first_name: 'Grace',
    last_name: 'Nabirye',
    phone: '+256 752 345 678',
    role: 'ngo',
    organization: 'AgriGrow Uganda Foundation',
    location: 'Kampala',
    is_verified: true,
    created_at: '2025-01-15T08:00:00.000Z',
    updated_at: '2025-01-15T08:00:00.000Z',
  },
  admin: {
    id: 4,
    email: 'admin@example.com',
    first_name: 'David',
    last_name: 'Mugisha',
    phone: '+256 782 998 112',
    role: 'admin',
    organization: 'FieldSignal 360 Operations',
    location: 'Kampala',
    is_verified: true,
    created_at: '2025-01-01T08:00:00.000Z',
    updated_at: '2025-01-01T08:00:00.000Z',
  },
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let storedToken: string | null = null
    let storedUser: string | null = null
    try {
      storedToken =
        localStorage.getItem("token") || sessionStorage.getItem("token")
      storedUser =
        localStorage.getItem("user") || sessionStorage.getItem("user")
      if (storedToken && isJwtExpired(storedToken)) {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        sessionStorage.removeItem("token")
        sessionStorage.removeItem("user")
        storedToken = null
        storedUser = null
      }
    } catch {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      sessionStorage.removeItem("token")
      sessionStorage.removeItem("user")
    }
    queueMicrotask(() => {
      if (storedToken && storedUser) {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      }
      setIsLoading(false)
    })
  }, [])

  const persistSession = (authToken: string, authUser: User, remember: boolean) => {
    const store = remember ? localStorage : sessionStorage
    const other = remember ? sessionStorage : localStorage
    other.removeItem("token")
    other.removeItem("user")
    store.setItem("token", authToken)
    store.setItem("user", JSON.stringify(authUser))
    localStorage.setItem("userRole", authUser.role)
  }

  const login = async (email: string, password: string, rememberMe = true): Promise<User> => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (!data.success) {
      throw new Error(data.error || "Login failed")
    }

    const loggedUser: User = data.data.user
    setUser(loggedUser)
    setToken(data.data.token)
    persistSession(data.data.token, loggedUser, rememberMe)
    return loggedUser
  }

  const register = async (data: RegisterData): Promise<User> => {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    const result = await response.json()

    if (!result.success) {
      throw new Error(result.error || "Registration failed")
    }

    const newUser: User = result.data.user
    setUser(newUser)
    setToken(result.data.token)
    persistSession(result.data.token, newUser, true)
    return newUser
  }

  const switchDemoRole = (role: UserRole) => {
    const demoUser = DEMO_FALLBACK_USERS[role]
    setUser(demoUser)
    setToken('demo-session-token')
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    localStorage.setItem('token', 'demo-session-token')
    localStorage.setItem('user', JSON.stringify(demoUser))
    localStorage.setItem('userRole', demoUser.role)
  }

  const updateProfile = (patch: Partial<User>) => {
    setUser((prev) => {
      const base = prev || DEMO_FALLBACK_USERS.farmer
      const updated: User = { ...base, ...patch, updated_at: new Date().toISOString() }
      try {
        const store = localStorage.getItem('token') ? localStorage : sessionStorage
        store.setItem('user', JSON.stringify(updated))
      } catch {
        // storage unavailable
      }
      return updated
    })
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('userRole')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    void fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        logout,
        switchDemoRole,
        updateProfile,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
