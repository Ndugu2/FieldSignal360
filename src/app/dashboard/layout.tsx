"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell, Menu, ChevronDown, Settings, Store, LogOut, CheckCheck } from "lucide-react"
import Sidebar from "@/components/dashboard/Sidebar"
import ProtectedRoute from "@/components/auth/ProtectedRoute"
import { useAuth } from "@/contexts/AuthContext"
import { useAppData } from "@/contexts/AppDataContext"
import { ThemeToggle } from "@/components/ui/ThemeToggle"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { user, logout } = useAuth()
  const { notifications, unreadNotifications, markAllNotificationsRead } = useAppData()

  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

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

            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <ThemeToggle />

              {/* Live Notifications Dropdown */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => {
                    setNotifOpen((v) => !v)
                    setProfileOpen(false)
                  }}
                  className="relative p-2 rounded-full text-[#375245] hover:bg-[#F2F6F3] transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                      {unreadNotifications}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="fixed inset-x-3 top-[68px] sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2 sm:w-80 bg-white rounded-2xl shadow-xl border border-[#DCE8DF] overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-[#EEF4F0] flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#063B22]">Notifications</span>
                      {unreadNotifications > 0 && (
                        <button
                          onClick={markAllNotificationsRead}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#118A44] hover:underline"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#EEF4F0]">
                      {notifications.slice(0, 6).map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          onClick={() => setNotifOpen(false)}
                          className={`block px-4 py-3 hover:bg-[#F7FAF8] transition-colors ${
                            !n.read ? "bg-[#E6F5EC]/60" : ""
                          }`}
                        >
                          <p className="text-xs font-bold text-[#063B22]">{n.title}</p>
                          <p className="text-xs text-[#5A7265] mt-0.5">{n.description}</p>
                          <p className="text-[10px] text-[#7A9083] mt-1">{n.time}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Menu Dropdown */}
              <div className="relative pl-2 border-l border-[#E2EBE5]" ref={profileRef}>
                <button
                  onClick={() => {
                    setProfileOpen((v) => !v)
                    setNotifOpen(false)
                  }}
                  className="flex items-center gap-2.5 rounded-xl px-1.5 py-1 hover:bg-[#F2F6F3] transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-[#0E7A3D] text-white font-bold text-xs flex items-center justify-center shadow-sm">
                    {initials}
                  </div>
                  <div className="hidden sm:block leading-tight text-left">
                    <p className="text-sm font-semibold text-[#0B2E1E]">{fullName}</p>
                    <p className="text-[11px] text-[#5A7265] flex items-center gap-0.5">
                      {roleLabel}
                      <ChevronDown className="w-3 h-3" />
                    </p>
                  </div>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-[#DCE8DF] py-1.5 z-50">
                    <Link
                      href="/dashboard/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#063B22] hover:bg-[#F3F7F4]"
                    >
                      <Settings className="w-4 h-4 text-[#118A44]" />
                      Account Settings
                    </Link>
                    <Link
                      href="/marketplace"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#063B22] hover:bg-[#F3F7F4]"
                    >
                      <Store className="w-4 h-4 text-[#118A44]" />
                      Marketplace
                    </Link>
                    <div className="my-1 border-t border-[#EEF4F0]" />
                    <button
                      onClick={() => {
                        setProfileOpen(false)
                        logout()
                        router.push("/login")
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Main Dashboard Content */}
          <main className="flex-1 p-3.5 sm:p-6 lg:p-8 pb-20 lg:pb-8 max-w-[1400px] w-full mx-auto min-w-0">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
