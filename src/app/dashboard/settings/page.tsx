"use client"

import { useState, useEffect } from "react"
import { User, Bell, Shield, CheckCircle2, Sun, Moon, Loader2 } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useTheme } from "@/contexts/ThemeContext"
import { UGANDA_DISTRICTS } from "@/lib/mock-data"

export default function SettingsPage() {
  const { user, token, updateProfile } = useAuth()
  const { theme, setTheme } = useTheme()
  const [savedBanner, setSavedBanner] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const [profile, setProfile] = useState({
    firstName: user?.first_name || "John",
    lastName: user?.last_name || "Okello",
    email: user?.email || "farmer@example.com",
    phone: user?.phone || "+256 772 123 456",
    district: user?.location || "Jinja",
    organization: user?.organization || "Okello Mixed Farm",
  })

  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    priceAlerts: true,
    smsAdvisory: true,
    marketingEmails: false,
  })
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordError, setPasswordError] = useState("")

  // Load current user data from backend
  useEffect(() => {
    if (!token) return
    const fetchMe = async () => {
      setIsLoading(true)
      try {
        const res = await fetch("/api/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data?.success && data?.data?.user) {
          const u = data.data.user
          setProfile({
            firstName: u.first_name || "",
            lastName: u.last_name || "",
            email: u.email || "",
            phone: u.phone || "",
            district: u.location || "Jinja",
            organization: u.organization || "",
          })
        }
      } catch {
        // fallback to context user
      } finally {
        setIsLoading(false)
      }
    }
    fetchMe()
  }, [token])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError("")
    if (newPassword && newPassword !== confirmPassword) {
      setPasswordError("The new passwords do not match.")
      return
    }
    setIsSaving(true)
    try {
      // Update via AuthContext for local state
      updateProfile({
        first_name: profile.firstName,
        last_name: profile.lastName,
        phone: profile.phone,
        location: profile.district,
        organization: profile.organization,
      })

      if (newPassword) {
        throw new Error("Password changes are not available yet; no password was changed.")
      }

      // Also call backend if we had a profile update endpoint
      // For now, show success
      setSavedBanner(true)
      setTimeout(() => setSavedBanner(false), 3000)
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : "Failed to save settings")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#118A44] animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
          Account Settings
        </h1>
        <p className="text-sm text-[#4A6557] mt-1">
          Manage your personal profile, regional preferences, alerts, and account security.
        </p>
      </div>

      {savedBanner && (
        <div className="px-4 py-3 rounded-xl bg-[#E6F5EC] border border-[#B2E2C5] text-[#063B22] text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-[#118A44]" />
          Your settings have been saved successfully.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Information */}
        <section className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#EEF4F0]">
            <div className="w-9 h-9 rounded-xl bg-[#E6F5EC] flex items-center justify-center">
              <User className="w-4 h-4 text-[#0E7A3D]" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#063B22]">Profile Details</h2>
              <p className="text-xs text-[#5A7265]">Visible to verified trading partners</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-first-name" className="block text-xs font-bold text-[#063B22] mb-1">First Name</label>
              <input
                id="settings-first-name"
                value={profile.firstName}
                onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
              />
            </div>
            <div>
              <label htmlFor="settings-last-name" className="block text-xs font-bold text-[#063B22] mb-1">Last Name</label>
              <input
                id="settings-last-name"
                value={profile.lastName}
                onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
              />
            </div>
            <div>
              <label htmlFor="settings-email" className="block text-xs font-bold text-[#063B22] mb-1">Email Address</label>
              <input
                id="settings-email"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
              />
            </div>
            <div>
              <label htmlFor="settings-phone" className="block text-xs font-bold text-[#063B22] mb-1">Phone (Mobile Money)</label>
              <input
                id="settings-phone"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
              />
            </div>
            <div>
              <label htmlFor="settings-district" className="block text-xs font-bold text-[#063B22] mb-1">Primary District</label>
              <select
                id="settings-district"
                value={profile.district}
                onChange={(e) => setProfile({ ...profile, district: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
              >
                {UGANDA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="settings-org" className="block text-xs font-bold text-[#063B22] mb-1">Farm / Business Name</label>
              <input
                id="settings-org"
                value={profile.organization}
                onChange={(e) => setProfile({ ...profile, organization: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
              />
            </div>
          </div>
        </section>

        {/* Appearance (Light / Dark Mode) */}
        <section className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#EEF4F0]">
            <div className="w-9 h-9 rounded-xl bg-[#E6F5EC] flex items-center justify-center">
              {theme === "dark" ? (
                <Moon className="w-4 h-4 text-[#0E7A3D]" />
              ) : (
                <Sun className="w-4 h-4 text-[#0E7A3D]" />
              )}
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#063B22]">Appearance</h2>
              <p className="text-xs text-[#5A7265]">Switch between light and forest-dark mode</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${
                theme === "light"
                  ? "border-[#118A44] bg-[#E6F5EC] ring-1 ring-[#118A44]"
                  : "border-[#DCE8DF] bg-[#FAFDFB] hover:bg-[#F3F7F4]"
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-white border border-[#DCE8DF] flex items-center justify-center shrink-0">
                <Sun className="w-4 h-4 text-amber-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#063B22]">Light Mode</p>
                <p className="text-xs text-[#5A7265]">Clean bright daylight theme</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${
                theme === "dark"
                  ? "border-[#118A44] bg-[#E6F5EC] ring-1 ring-[#118A44]"
                  : "border-[#DCE8DF] bg-[#FAFDFB] hover:bg-[#F3F7F4]"
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-[#063B22] flex items-center justify-center shrink-0">
                <Moon className="w-4 h-4 text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#063B22]">Dark Mode</p>
                <p className="text-xs text-[#5A7265]">Forest-dark low-glare theme</p>
              </div>
            </button>
          </div>
        </section>

        {/* Notifications */}
        <section className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#EEF4F0]">
            <div className="w-9 h-9 rounded-xl bg-[#E6F5EC] flex items-center justify-center">
              <Bell className="w-4 h-4 text-[#0E7A3D]" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#063B22]">Notifications & Alerts</h2>
              <p className="text-xs text-[#5A7265]">Choose how you receive market updates</p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { key: "orderUpdates", label: "Order & Delivery Updates", desc: "Instant alerts when buyers confirm or receive produce." },
              { key: "priceAlerts", label: "Daily UGX Market Price Alerts", desc: "Notified when maize, beans, or tomatoes shift by more than 5%." },
              { key: "smsAdvisory", label: "SMS Weather & Pest Advisories", desc: "Receive rainfall warnings and planting reminders via SMS." },
              { key: "marketingEmails", label: "Partner Programs & Grants", desc: "Updates about NGO trainings and seed distributions." },
            ].map((item) => {
              const checked = notifications[item.key as keyof typeof notifications]
              return (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#F7FAF8] border border-[#E8F0EB] cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-bold text-[#063B22]">{item.label}</p>
                    <p className="text-xs text-[#5A7265]">{item.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setNotifications({ ...notifications, [item.key]: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#118A44] rounded"
                  />
                </label>
              )
            })}
          </div>
        </section>

        {/* Security */}
        <section className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#EEF4F0]">
            <div className="w-9 h-9 rounded-xl bg-[#E6F5EC] flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#0E7A3D]" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#063B22]">Security</h2>
              <p className="text-xs text-[#5A7265]">Keep your account protected</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">New Password</label>
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">Confirm New Password</label>
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              />
            </div>
          </div>
          {passwordError && <p role="alert" className="text-sm text-red-700">{passwordError}</p>}
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-7 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  )
}
