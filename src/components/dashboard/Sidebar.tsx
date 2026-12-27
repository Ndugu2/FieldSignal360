"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Sprout,
  Wheat,
  Package,
  ShoppingBag,
  MessageSquare,
  TrendingUp,
  Sparkles,
  CreditCard,
  Settings,
  LogOut,
  Store,
  Heart,
  FileText,
  Users,
  ShieldCheck,
  X,
  Map,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/AuthContext"
import { useAppData } from "@/contexts/AppDataContext"
import { BrandLogo } from "@/components/ui/BrandLogo"
import type { UserRole } from "@/types"

interface NavItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
  matchExact?: boolean
}

const farmerNavItems: NavItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, matchExact: true },
  { name: "My Farm", href: "/dashboard/production", icon: Sprout },
  { name: "My Farms", href: "/dashboard/farms", icon: Map },
  { name: "My Crops", href: "/dashboard/crops", icon: Wheat },
  { name: "My Produce", href: "/dashboard/add-product", icon: Package },
  { name: "My Listings", href: "/dashboard/listings", icon: Store },
  { name: "Profile", href: "/dashboard/profile", icon: User },
  { name: "Orders", href: "/dashboard/orders", icon: ShoppingBag },
  { name: "Messages", href: "/dashboard/messages", icon: MessageSquare, badge: 3 },
  { name: "Market Prices", href: "/dashboard/prices", icon: TrendingUp },
  { name: "AI Assistant", href: "/dashboard/assistant", icon: Sparkles },
  { name: "Payments", href: "/dashboard/payments", icon: CreditCard },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
]

const buyerNavItems: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/buyer", icon: LayoutDashboard, matchExact: true },
  { name: "Browse Produce", href: "/marketplace", icon: Store },
  { name: "Profile", href: "/dashboard/profile", icon: User },
  { name: "My Orders", href: "/dashboard/orders", icon: ShoppingBag },
  { name: "Messages", href: "/dashboard/messages", icon: MessageSquare, badge: 2 },
  { name: "Saved Items", href: "/dashboard/favourite", icon: Heart },
  { name: "Market Prices", href: "/dashboard/prices", icon: TrendingUp },
  { name: "Invoices", href: "/dashboard/invoices", icon: FileText },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
]

const ngoNavItems: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/ngo", icon: LayoutDashboard, matchExact: true },
  { name: "Market Intelligence", href: "/dashboard/prices", icon: TrendingUp },
  { name: "AI Assistant", href: "/dashboard/assistant", icon: Sparkles },
  { name: "Production", href: "/dashboard/production", icon: Wheat },
  { name: "Marketplace", href: "/marketplace", icon: Store },
  { name: "Admin View", href: "/dashboard/admin", icon: ShieldCheck },
]

const adminNavItems: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard, matchExact: true },
  { name: "NGO Overview", href: "/dashboard/ngo", icon: Users },
  { name: "Market Intelligence", href: "/dashboard/prices", icon: TrendingUp },
  { name: "Marketplace", href: "/marketplace", icon: Store },
  { name: "Farmer View", href: "/dashboard", icon: Sprout, matchExact: true },
  { name: "Buyer View", href: "/dashboard/buyer", icon: ShoppingBag },
  { name: "AI Assistant", href: "/dashboard/assistant", icon: Sparkles },
]

interface SidebarProps {
  open?: boolean
  onClose?: () => void
}

export default function Sidebar({ open = false, onClose }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout, switchDemoRole } = useAuth()
  const { unreadMessages } = useAppData()

  // Pick sidebar navigation intuitively from active route or role
  const effectiveNav: NavItem[] = pathname?.startsWith("/dashboard/buyer")
    ? buyerNavItems
    : pathname?.startsWith("/dashboard/ngo")
    ? ngoNavItems
    : pathname?.startsWith("/dashboard/admin")
    ? adminNavItems
    : pathname?.startsWith("/dashboard/prices") || pathname?.startsWith("/dashboard/assistant")
    ? user?.role === "ngo"
      ? ngoNavItems
      : farmerNavItems
    : user?.role === "buyer"
    ? buyerNavItems
    : user?.role === "ngo"
    ? ngoNavItems
    : user?.role === "admin"
    ? adminNavItems
    : farmerNavItems

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const handleQuickRole = (role: UserRole, href: string) => {
    switchDemoRole(role)
    router.push(href)
    onClose?.()
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#063B22] text-white w-64 shrink-0">
      {/* Brand header */}
      <div className="px-5 pt-6 pb-5 flex items-center justify-between">
        <Link href="/" onClick={onClose}>
          <BrandLogo variant="light" size="md" />
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-emerald-100 hover:bg-emerald-900"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {effectiveNav.map((item) => {
          const Icon = item.icon
          const isActive = item.matchExact
            ? pathname === item.href
            : pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all",
                isActive
                  ? "bg-[#118A44] text-white shadow-sm"
                  : "text-emerald-100/85 hover:bg-[#0D5632] hover:text-white"
              )}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{item.name}</span>
              </span>
              {item.name === "Messages" && unreadMessages > 0 && (
                <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  {unreadMessages}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Quick Role Switcher for exploring all 9 mockup screens */}
      <div className="px-3 py-3 border-t border-emerald-900/80">
        <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300/70">
          Switch View
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { label: "Farmer", role: "farmer" as UserRole, href: "/dashboard" },
            { label: "Buyer", role: "buyer" as UserRole, href: "/dashboard/buyer" },
            { label: "NGO", role: "ngo" as UserRole, href: "/dashboard/ngo" },
            { label: "Admin", role: "admin" as UserRole, href: "/dashboard/admin" },
          ].map((r) => (
            <button
              key={r.role}
              onClick={() => handleQuickRole(r.role, r.href)}
              className={cn(
                "px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors text-left",
                user?.role === r.role
                  ? "bg-emerald-800 text-emerald-100 ring-1 ring-emerald-500/50"
                  : "bg-[#0A4A2B] text-emerald-200/80 hover:bg-[#0D5632] hover:text-white"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Log Out */}
      <div className="px-3 pb-4 pt-2 border-t border-emerald-900/80">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-emerald-100/85 hover:bg-red-900/50 hover:text-white transition-colors w-full text-left"
        >
          <LogOut className="w-[18px] h-[18px]" />
          Log Out
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex h-screen sticky top-0 shrink-0 shadow-lg">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={onClose}
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  )
}
