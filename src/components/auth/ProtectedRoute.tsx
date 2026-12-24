"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import type { UserRole } from "@/types"

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, switchDemoRole } = useAuth()
  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Auto-select the matching demo persona so every screen can be previewed immediately
      const targetRole: UserRole = pathname?.startsWith("/dashboard/buyer")
        ? "buyer"
        : pathname?.startsWith("/dashboard/ngo")
        ? "ngo"
        : pathname?.startsWith("/dashboard/admin")
        ? "admin"
        : "farmer"
      switchDemoRole(targetRole)
    }
  }, [isAuthenticated, isLoading, pathname, switchDemoRole])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F2F6F3]">
        <div className="text-center">
          <div className="w-11 h-11 border-4 border-[#118A44] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-sm font-medium text-[#375245]">Loading FieldSignal 360...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
