"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { BrandLogo } from "@/components/ui/BrandLogo"
import { ThemeToggle } from "@/components/ui/ThemeToggle"
import { UGANDA_DISTRICTS } from "@/lib/mock-data"
import type { UserRole } from "@/types"

interface AuthSplitViewProps {
  initialTab?: "login" | "register"
}

export function AuthSplitView({ initialTab = "login" }: AuthSplitViewProps) {
  const router = useRouter()
  const { login, register, switchDemoRole, isAuthenticated, isLoading: authLoading, token } = useAuth()
  const [tab, setTab] = useState<"login" | "register">(initialTab)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [nextPath, setNextPath] = useState<string | null>(null)

  // Login fields
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")

  // Register fields
  const [regData, setRegData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "farmer" as UserRole,
    organization: "",
    location: "",
    password: "",
    confirmPassword: "",
  })

  useEffect(() => {
    if (typeof window === "undefined") return
    const params = new URLSearchParams(window.location.search)
    const roleParam = params.get("role")
    const nextParam = params.get("next")
    if (nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")) {
      queueMicrotask(() => {
        setNextPath(nextParam)
        setNotice("Please sign in to continue to the page you requested.")
      })
    }
    if (roleParam && ["farmer", "buyer"].includes(roleParam)) {
      queueMicrotask(() =>
        setRegData((prev) => ({ ...prev, role: roleParam as UserRole }))
      )
    }
  }, [])

  // Already signed in — send users to their dashboard instead of the form.
  // Demo sessions stay on the form so users can switch roles or sign in for real.
  const isRealSession = isAuthenticated && token !== "demo-session-token"
  useEffect(() => {
    if (!authLoading && isRealSession) {
      const target = nextPath || "/dashboard"
      queueMicrotask(() => router.replace(target))
    }
  }, [authLoading, isRealSession, nextPath, router])

  const redirectAfterAuth = (role: string) => {
    if (nextPath) {
      router.push(nextPath)
      return
    }
    if (role === "buyer") router.push("/dashboard/buyer")
    else if (role === "ngo") router.push("/dashboard/ngo")
    else if (role === "admin") router.push("/dashboard/admin")
    else router.push("/dashboard")
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setNotice("")
    setIsLoading(true)
    try {
      const loggedUser = await login(loginEmail, loginPassword, rememberMe)
      redirectAfterAuth(loggedUser.role)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setNotice("")
    if (regData.password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }
    if (regData.password !== regData.confirmPassword) {
      setError("Passwords do not match")
      return
    }
    if (regData.phone && !/^[+\d][\d\s-]{6,}$/.test(regData.phone.trim())) {
      setError("Enter a valid phone number, e.g. +256 772 123 456")
      return
    }
    setIsLoading(true)
    try {
      const created = await register({
        email: regData.email,
        password: regData.password,
        first_name: regData.firstName,
        last_name: regData.lastName,
        phone: regData.phone,
        role: regData.role,
        organization: regData.organization,
        location: regData.location,
      })
      redirectAfterAuth(created.role)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSocial = (provider: string) => {
    setError("")
    setNotice(`${provider} sign-in is coming soon. Use email or a quick demo account for now.`)
  }

  const handleQuickDemo = (role: UserRole) => {
    switchDemoRole(role)
    redirectAfterAuth(role)
  }

  return (
    <div className="min-h-screen bg-[#EEF4F0] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[980px] bg-white rounded-[24px] shadow-2xl shadow-emerald-950/10 border border-[#DCE8DF] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[600px]">
        {/* Left Brand Panel (Screen 2) */}
        <div className="md:col-span-5 relative bg-[#063B22] flex flex-col items-center justify-center p-8 text-center text-white overflow-hidden min-h-[240px]">
          <Image
            src="/images/auth-farm-hills.jpg"
            alt="Green terraced farmland hills in Uganda"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 40vw"
            className="object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#063B22]/80 via-[#063B22]/65 to-[#042817]/90" />

          <div className="relative z-10 flex flex-col items-center space-y-4">
            <Link href="/">
              <BrandLogo variant="light" size="lg" stacked />
            </Link>
            <p className="text-base sm:text-lg font-medium text-emerald-50 max-w-[240px] leading-snug">
              Connecting Farmers to Better Markets.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center relative">
          <div className="flex justify-end mb-2 -mt-2">
            <ThemeToggle showLabel />
          </div>
          {/* Tabs */}
          <div className="grid grid-cols-2 border-b border-[#E2EBE5] mb-7">
            <button
              type="button"
              onClick={() => {
                setTab("login")
                setError("")
                setNotice("")
              }}
              className={`pb-3.5 text-base font-bold transition-colors relative ${
                tab === "login"
                  ? "text-[#063B22]"
                  : "text-[#7A9083] hover:text-[#375245]"
              }`}
            >
              Login
              {tab === "login" && (
                <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#118A44] rounded-full" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("register")
                setError("")
                setNotice("")
              }}
              className={`pb-3.5 text-base font-bold transition-colors relative ${
                tab === "register"
                  ? "text-[#063B22]"
                  : "text-[#7A9083] hover:text-[#375245]"
              }`}
            >
              Register
              {tab === "register" && (
                <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#118A44] rounded-full" />
              )}
            </button>
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
          {notice && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-[#E6F5EC] border border-[#BFE8CF] text-[#0B5230] text-sm">
              {notice}
            </div>
          )}

          {tab === "login" ? (
            <div className="space-y-5">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6B8476] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] placeholder:text-[#7A9083] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  />
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B8476] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    className="w-full h-11 pl-10 pr-10 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] placeholder:text-[#7A9083] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B8476] hover:text-[#063B22]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <label className="flex items-center gap-2 cursor-pointer text-[#4A6557]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#C5D8CB] accent-[#118A44]"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() => setError("Password reset links are disabled in demo mode. Use quick demo sign-in below.")}
                    className="font-semibold text-[#118A44] hover:text-[#063B22]"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 rounded-xl bg-[#063B22] hover:bg-[#0B5230] text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-60"
                >
                  {isLoading ? "Signing In..." : "Sign In"}
                </button>
              </form>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-[#E2EBE5]" />
                <span className="text-xs text-[#6B8476]">or</span>
                <div className="flex-1 h-px bg-[#E2EBE5]" />
              </div>

              {/* Social Buttons */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleSocial("Google")}
                  className="w-full h-11 rounded-xl border border-[#D4E2D9] bg-white hover:bg-[#F3F7F4] text-sm font-medium text-[#1E3A2C] flex items-center justify-center gap-2.5 transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </button>
                <button
                  type="button"
                  onClick={() => handleSocial("Microsoft")}
                  className="w-full h-11 rounded-xl border border-[#D4E2D9] bg-white hover:bg-[#F3F7F4] text-sm font-medium text-[#1E3A2C] flex items-center justify-center gap-2.5 transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 21 21">
                    <rect x="1" y="1" width="9" height="9" fill="#F25022" />
                    <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
                    <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
                    <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
                  </svg>
                  Continue with Microsoft
                </button>
              </div>

              {/* Instant Demo Access */}
              <div className="pt-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B8476] mb-1 text-center">
                  Quick Demo Dashboards
                </p>
                <p className="text-[10px] text-[#6B8476] mb-2 text-center">
                  Email: <code className="font-mono">farmer@example.com</code> • Password:{" "}
                  <code className="font-mono">password123</code>
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(["farmer", "buyer", "ngo", "admin"] as UserRole[]).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleQuickDemo(role)}
                      className="py-1.5 rounded-lg bg-[#E6F5EC] hover:bg-[#118A44] text-[#063B22] hover:text-white text-xs font-semibold capitalize transition-colors"
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-center text-xs sm:text-sm text-[#4A6557]">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setTab("register")
                    setError("")
                    setNotice("")
                  }}
                  className="font-bold text-[#118A44] hover:text-[#063B22]"
                >
                  Register now
                </button>
              </p>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <User className="w-4 h-4 text-[#6B8476] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    placeholder="First Name"
                    value={regData.firstName}
                    onChange={(e) => setRegData({ ...regData, firstName: e.target.value })}
                    required
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  />
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6B8476] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    placeholder="Last Name"
                    value={regData.lastName}
                    onChange={(e) => setRegData({ ...regData, lastName: e.target.value })}
                    required
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  />
                </div>
              </div>

              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B8476] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={regData.email}
                  onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                  required
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#6B8476] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    placeholder="+256 7XX XXX XXX"
                    value={regData.phone}
                    onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  />
                </div>
                <select
                  value={regData.role}
                  onChange={(e) => setRegData({ ...regData, role: e.target.value as UserRole })}
                  className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                >
                  <option value="farmer">I want to sell produce (Farmer)</option>
                  <option value="buyer">I want to buy produce (Buyer)</option>
                </select>
              </div>

              <select
                value={regData.location}
                onChange={(e) => setRegData({ ...regData, location: e.target.value })}
                required
                className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
              >
                <option value="">Select your district</option>
                {UGANDA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B8476] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={regData.password}
                    onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                    required
                    minLength={8}
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  />
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B8476] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Confirm Password"
                    value={regData.confirmPassword}
                    onChange={(e) => setRegData({ ...regData, confirmPassword: e.target.value })}
                    required
                    minLength={8}
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  />
                </div>
              </div>
              <p className="text-[11px] text-[#7A9083] -mt-1">
                Password must be at least 8 characters.
              </p>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl bg-[#063B22] hover:bg-[#0B5230] text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-60 mt-1"
              >
                {isLoading ? "Creating Account..." : "Create Account"}
              </button>

              <p className="text-center text-xs sm:text-sm text-[#4A6557] pt-2">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setTab("login")
                    setError("")
                    setNotice("")
                  }}
                  className="font-bold text-[#118A44] hover:text-[#063B22]"
                >
                  Sign In
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
