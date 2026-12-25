"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Users,
  ShoppingBag,
  BarChart3,
  Settings,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react"
import { useAppData } from "@/contexts/AppDataContext"

type MgmtTab = "users" | "products" | "reports" | "settings"

const MANAGEMENT_ITEMS: {
  id: MgmtTab
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  {
    id: "users",
    label: "Manage Users",
    description: "Farmers, buyers, NGOs, and regional admins",
    icon: Users,
  },
  {
    id: "products",
    label: "Manage Products",
    description: "Approve, feature, and audit marketplace listings",
    icon: ShoppingBag,
  },
  {
    id: "reports",
    label: "View Reports",
    description: "UGX trade volume, payouts, and regional growth",
    icon: BarChart3,
  },
  {
    id: "settings",
    label: "System Settings",
    description: "Platform integrations, SMS alerts, and permissions",
    icon: Settings,
  },
]

const SAMPLE_USERS = [
  { name: "John Okello", role: "Farmer", region: "Jinja", status: "Active" },
  { name: "Mary Wanyama", role: "Buyer", region: "Kampala", status: "Active" },
  { name: "Grace Nabirye", role: "NGO", region: "Mbale", status: "Active" },
  { name: "Samuel Opio", role: "Farmer", region: "Iganga", status: "Verified" },
]

export default function AdminDashboard() {
  const { products, toggleVerifyMethod } = useAppData()
  const [activeTab, setActiveTab] = useState<MgmtTab>("users")

  const kpis = [
    { value: "1.2K", label: "Users" },
    { value: "6", label: "Branches" },
    { value: "98%", label: "Active" },
  ]

  return (
    <div className="space-y-6">
      {/* Header (Screen 9 - Admin Dashboard) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            Admin Dashboard
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            Platform operations, branch health, and user administration.
          </p>
        </div>

        <Link
          href="/dashboard/ngo"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#118A44] hover:text-[#063B22]"
        >
          Open NGO Dashboard <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6"
          >
            <p className="text-3xl font-extrabold text-[#063B22] tracking-tight">
              {kpi.value}
            </p>
            <p className="text-sm font-medium text-[#5A7265] mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Platform Management + Interactive Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-[#063B22] mb-4">
            Platform Management
          </h2>

          <div className="divide-y divide-[#EEF4F0]">
            {MANAGEMENT_ITEMS.map((item) => {
              const Icon = item.icon
              const isSelected = activeTab === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-3 py-3.5 px-3 rounded-xl text-left transition-colors ${
                    isSelected
                      ? "bg-[#E6F5EC] text-[#063B22]"
                      : "hover:bg-[#F7FAF8] text-[#1E3A2C]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-[#0E7A3D] text-white"
                          : "bg-[#F2F6F3] text-[#063B22]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{item.label}</p>
                      <p className="text-xs text-[#5A7265] truncate">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#5A7265] shrink-0" />
                </button>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6 flex flex-col">
          {activeTab === "users" && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-extrabold text-[#063B22]">
                  Recent Platform Accounts
                </h2>
                <span className="text-xs font-semibold text-[#118A44] bg-[#E6F5EC] px-2.5 py-1 rounded-full">
                  1,248 Total
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#E2EBE5] text-left text-xs uppercase text-[#5A7265]">
                      <th className="py-2.5 px-2 font-semibold">User</th>
                      <th className="py-2.5 px-2 font-semibold">Role</th>
                      <th className="py-2.5 px-2 font-semibold">Region</th>
                      <th className="py-2.5 px-2 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_USERS.map((u) => (
                      <tr key={u.name} className="border-b border-[#EEF4F0] last:border-0">
                        <td className="py-3 px-2 font-bold text-[#063B22]">{u.name}</td>
                        <td className="py-3 px-2 text-[#375245]">{u.role}</td>
                        <td className="py-3 px-2 text-[#5A7265]">{u.region}</td>
                        <td className="py-3 px-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-xs font-semibold">
                            {u.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === "products" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-[#063B22]">
                    Marketplace Verification ({products.length})
                  </h2>
                  <p className="text-xs text-[#5A7265]">
                    Approve or revoke verified farming method badges live.
                  </p>
                </div>
                <Link
                  href="/marketplace"
                  className="text-xs font-semibold text-[#118A44] hover:underline"
                >
                  Open Marketplace →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                {products.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-[#F7FAF8] border border-[#E4EEE8] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#063B22] truncate">
                        {item.title} ({item.district})
                      </p>
                      <p className="text-xs text-[#118A44] font-semibold">
                        UGX {item.price_per_unit.toLocaleString()}/{item.unit} • {item.farming_method || "Conv."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleVerifyMethod(item.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 transition-colors ${
                        item.is_method_verified
                          ? "bg-[#E6F5EC] text-[#0E7A3D] hover:bg-amber-100 hover:text-amber-800"
                          : "bg-amber-100 text-amber-800 hover:bg-[#E6F5EC] hover:text-[#0E7A3D]"
                      }`}
                    >
                      {item.is_method_verified ? "Verified ✓" : "Approve"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "reports" && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-[#063B22]">
                Trade & Financial Summary
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F7FAF8] border border-[#E4EEE8]">
                  <p className="text-xs text-[#5A7265]">Total Trade Volume</p>
                  <p className="text-xl font-extrabold text-[#063B22] mt-1">UGX 2.3B+</p>
                </div>
                <div className="p-4 rounded-xl bg-[#F7FAF8] border border-[#E4EEE8]">
                  <p className="text-xs text-[#5A7265]">Monthly Payouts</p>
                  <p className="text-xl font-extrabold text-[#118A44] mt-1">UGX 184M</p>
                </div>
              </div>
              <p className="text-xs text-[#5A7265]">
                All regional branches (Kampala, Jinja, Mbale, Iganga, Gulu, Mbarara) are reconciled through December 2026.
              </p>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="space-y-3">
              <h2 className="text-lg font-extrabold text-[#063B22]">
                System Health & Controls
              </h2>
              <div className="p-3.5 rounded-xl bg-[#E6F5EC] border border-[#C0E7CE] flex items-center gap-3 text-sm text-[#063B22]">
                <CheckCircle2 className="w-5 h-5 text-[#118A44] shrink-0" />
                <span>API Server & Marketplace Catalog — <strong>99.9% uptime</strong></span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#E6F5EC] border border-[#C0E7CE] flex items-center gap-3 text-sm text-[#063B22]">
                <ShieldCheck className="w-5 h-5 text-[#118A44] shrink-0" />
                <span>Database Backups — <strong>Daily automated snapshot active</strong></span>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-sm text-amber-800">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <span>Mobile Money Sandbox — <strong>Scheduled maintenance at 02:00 EAT</strong></span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
