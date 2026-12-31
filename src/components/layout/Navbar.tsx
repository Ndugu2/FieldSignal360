"use client"

import Link from "next/link"
import { useState } from "react"
import { usePathname } from "next/navigation"
import { Menu, X, LogOut, LayoutDashboard, ShoppingCart } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useCart } from "@/contexts/CartContext"
import { BrandLogo } from "@/components/ui/BrandLogo"
import { ThemeToggle } from "@/components/ui/ThemeToggle"

export default function Navbar() {
  const pathname = usePathname()
  const { user, isAuthenticated, logout } = useAuth()
  const { itemCount, openCart } = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)

  // Only show cart icon on marketplace-related pages
  const showCart = pathname?.startsWith("/marketplace") || pathname === "/"

  const dashboardHref =
    user?.role === "buyer"
      ? "/dashboard/buyer"
      : user?.role === "ngo"
      ? "/dashboard/ngo"
      : user?.role === "admin"
      ? "/dashboard/admin"
      : "/dashboard"

  const links = [
    { label: "Home", href: "/" },
    { label: "Marketplace", href: "/marketplace" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ]

  return (
    <header className="bg-white/95 backdrop-blur border-b border-[#E2EBE5] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px]">
          <Link href="/" className="shrink-0">
            <BrandLogo variant="dark" size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {links.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href.split("#")[0]) &&
                    !link.href.includes("#")
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`text-sm font-medium transition-colors ${
                    active
                      ? "text-[#118A44] font-semibold"
                      : "text-[#2B4337] hover:text-[#118A44]"
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            {showCart && (
              <button
                type="button"
                onClick={openCart}
                aria-label={`Open cart${itemCount > 0 ? `, ${itemCount} items` : ""}`}
                className="relative p-2 rounded-lg text-[#2B4337] hover:bg-[#F3F7F4] transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-[#0E7A3D] text-white text-[10px] font-bold leading-none px-1">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </button>
            )}
            {isAuthenticated ? (
              <>
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D4E2D9] text-sm font-medium text-[#0B2E1E] hover:bg-[#F3F7F4] transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#118A44]" />
                  {user?.first_name}
                </Link>
                <button
                  onClick={logout}
                  className="p-2 rounded-lg text-[#4B6357] hover:bg-red-50 hover:text-red-600 transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-5 py-2 rounded-lg border border-[#CFDCD4] text-sm font-semibold text-[#0B2E1E] hover:bg-[#F3F7F4] transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="px-5 py-2 rounded-lg bg-[#0E7A3D] text-white text-sm font-semibold hover:bg-[#0B6231] shadow-sm transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            {showCart && (
              <button
                type="button"
                onClick={openCart}
                aria-label={`Open cart${itemCount > 0 ? `, ${itemCount} items` : ""}`}
                className="relative p-2 rounded-lg text-[#0B2E1E] hover:bg-[#F3F7F4]"
              >
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-[#0E7A3D] text-white text-[10px] font-bold leading-none px-1">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </button>
            )}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg text-[#0B2E1E] hover:bg-[#F3F7F4]"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-[#E2EBE5] space-y-2">
            {links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#2B4337] hover:bg-[#E6F5EC] hover:text-[#118A44]"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex gap-2 pt-2 px-3">
              {isAuthenticated ? (
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2 rounded-lg bg-[#0E7A3D] text-white text-sm font-semibold"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center px-4 py-2 rounded-lg border border-[#CFDCD4] text-sm font-semibold text-[#0B2E1E]"
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center px-4 py-2 rounded-lg bg-[#0E7A3D] text-white text-sm font-semibold"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
