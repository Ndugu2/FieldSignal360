"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { X } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import type { UserRole } from "@/types"

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, token, user, switchDemoRole } = useAuth()
  const pathname = usePathname()
  const [showDemoBanner, setShowDemoBanner] = useState(true)

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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

  return (
    <>
      {children}
      {token === "demo-session-token" && showDemoBanner && (
        <div className="fixed bottom-4 right-4 z-40 max-w-xs bg-[#063B22]/95 text-white text-xs rounded-2xl px-4 py-2.5 shadow-lg border border-emerald-700/60 flex items-center gap-3 backdrop-blur">
          <span className="leading-snug">
            <strong className="text-emerald-300">Demo Mode</strong> ({user?.role || "farmer"}) —{" "}
            <Link href="/login" className="underline hover:text-emerald-200">
              Sign in
            </Link>
          </span>
          <button
            type="button"
            onClick={() => setShowDemoBanner(false)}
            aria-label="Dismiss demo mode notice"
            className="p-0.5 rounded hover:bg-emerald-800/80 text-emerald-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  )
}
