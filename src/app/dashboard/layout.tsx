"use client"

import { useState } from "react"
import Link from "next/link"
import { Bell, Menu, ChevronDown } from "lucide-react"
import Sidebar from "@/components/dashboard/Sidebar"
import ProtectedRoute from "@/components/auth/ProtectedRoute"
import { useAuth } from "@/contexts/AuthContext"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useAuth()

  const fullName = user ? `${user.first_name} ${user.last_name}` : "John Okello"
  const roleLabel =
    user?.role === "ngo"
      ? "NGO Manager"
      : user?.role === "admin"
      ? "Administrator"
      : user?.role === "buyer"
      ? "Buyer"
      : "Farmer"

  const initials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase()
    : "JO"

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-[#F2F6F3]">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Clean Top Bar */}
          <header className="h-16 bg-white border-b border-[#E2EBE5] px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-lg text-[#063B22] hover:bg-[#E6F5EC]"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link
                href="/marketplace"
                className="hidden sm:inline-flex items-center text-xs font-semibold text-[#118A44] bg-[#E6F5EC] hover:bg-[#D1FAE5] px-3 py-1.5 rounded-full transition-colors"
              >
                Visit Public Marketplace →
              </Link>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              <button
                className="relative p-2 rounded-full text-[#375245] hover:bg-[#F2F6F3] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
              </button>

              <div className="flex items-center gap-2.5 pl-2 border-l border-[#E2EBE5]">
                <div className="w-9 h-9 rounded-full bg-[#0E7A3D] text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  {initials}
                </div>
                <div className="hidden sm:block leading-tight">
                  <p className="text-sm font-semibold text-[#0B2E1E]">{fullName}</p>
                  <p className="text-[11px] text-[#5A7265] flex items-center gap-0.5">
                    {roleLabel}
                    <ChevronDown className="w-3 h-3" />
                  </p>
                </div>
              </div>
            </div>
          </header>

          {/* Main Dashboard Content */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
