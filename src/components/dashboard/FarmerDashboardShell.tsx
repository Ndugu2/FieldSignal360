"use client"

import Image from "next/image"
import Link from "next/link"
import {
  Plus,
  ShoppingCart,
  Store,
  Wallet,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useAppData } from "@/contexts/AppDataContext"
import { SalesTrendChart } from "@/components/dashboard/Charts"

function statusClassFor(status: string) {
  switch (status) {
    case "Pending":
      return "bg-amber-100 text-amber-800"
    case "Confirmed":
      return "bg-emerald-100 text-emerald-800"
    case "In Transit":
      return "bg-indigo-100 text-indigo-800"
    default:
      return "bg-green-600 text-white"
  }
}

export default function FarmerDashboardShell() {
  const { user } = useAuth()
  const { products, orders } = useAppData()
  const displayName = user ? `${user.first_name} ${user.last_name}` : "John Okello"

  const activeOrderCount = orders.filter(
    (o) => o.status !== "Delivered" && o.status !== "Cancelled"
  ).length
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0) + 3295000

  const kpis = [
    {
      label: "Produce Listings",
      value: String(products.length),
      icon: Store,
      iconBg: "bg-[#E6F5EC]",
      iconColor: "text-[#0E7A3D]",
    },
    {
      label: "Active Orders",
      value: String(activeOrderCount),
      icon: ShoppingCart,
      iconBg: "bg-[#E6F5EC]",
      iconColor: "text-[#0E7A3D]",
    },
    {
      label: "Estimated Revenue",
      value: `UGX ${totalRevenue.toLocaleString()}`,
      icon: Wallet,
      iconBg: "bg-[#E6F5EC]",
      iconColor: "text-[#0E7A3D]",
    },
    {
      label: "Growth",
      value: "12%",
      icon: TrendingUp,
      iconBg: "bg-[#E6F5EC]",
      iconColor: "text-[#0E7A3D]",
    },
  ]

  const recentOrders = orders.slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Greeting Header (Screen 3) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            Welcome, {displayName}!
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            Your farm business is growing.
          </p>
        </div>

        <Link
          href="/dashboard/add-product"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Produce
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 flex flex-col items-center text-center hover:border-[#B8DEC6] transition-colors"
            >
              <div
                className={`w-11 h-11 rounded-xl ${kpi.iconBg} flex items-center justify-center mb-3`}
              >
                <Icon className={`w-5 h-5 ${kpi.iconColor}`} />
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#063B22] tracking-tight">
                {kpi.value}
              </p>
              <p className="text-xs font-medium text-[#5A7265] mt-1">
                {kpi.label}
              </p>
            </div>
          )
        })}
      </div>

      {/* Sales Trend & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#063B22]">Sales Trend</h2>
              <p className="text-xs text-[#5A7265]">Monthly revenue performance (UGX)</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0E7A3D] bg-[#E6F5EC] px-2.5 py-1 rounded-full">
              <TrendingUp className="w-3.5 h-3.5" />
              +12% vs last season
            </span>
          </div>
          <SalesTrendChart />
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-[#063B22]">Recent Orders</h2>
            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#118A44] hover:text-[#063B22]"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {recentOrders.map((order) => (
              <Link
                key={order.id}
                href="/dashboard/orders"
                className="flex items-center gap-3.5 p-3 rounded-xl bg-[#F7FAF8] border border-[#E8F0EB] hover:border-[#C7E0D0] transition-colors"
              >
                <Image src={order.image} alt={order.item} width={48} height={48} unoptimized className="w-12 h-12 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-[#063B22] truncate">
                    {order.item} – {order.quantity}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusClassFor(order.status)}`}
                    >
                      {order.status}
                    </span>
                    <span className="text-[11px] text-[#6B8476] truncate">
                      {order.counterparty}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-medium text-[#6B8476] shrink-0">
                  {order.date}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-[#E6EFE9] flex items-center justify-between text-xs text-[#4A6557]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#118A44]" />
              Next payout scheduled Friday
            </span>
            <Link href="/dashboard/prices" className="font-semibold text-[#118A44] hover:underline">
              Check Prices
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Action Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/dashboard/prices"
          className="bg-white rounded-2xl border border-[#E2EBE5] p-4 hover:border-[#118A44] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-[#5A7265]">Top Market Price</p>
            <p className="text-sm font-extrabold text-[#063B22] mt-0.5">
              Beans: UGX 1,800/kg <span className="text-[#118A44]">↑ 6%</span>
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#118A44]" />
        </Link>
        <Link
          href="/dashboard/assistant"
          className="bg-white rounded-2xl border border-[#E2EBE5] p-4 hover:border-[#118A44] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-[#5A7265]">AI Advisory</p>
            <p className="text-sm font-extrabold text-[#063B22] mt-0.5">
              Ask about high-demand crops
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#118A44]" />
        </Link>
        <Link
          href="/dashboard/market"
          className="bg-white rounded-2xl border border-[#E2EBE5] p-4 hover:border-[#118A44] transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-[#5A7265]">Revenue & Stock</p>
            <p className="text-sm font-extrabold text-[#063B22] mt-0.5">
              Track crop capacity & payouts
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#118A44]" />
        </Link>
      </div>
    </div>
  )
}
