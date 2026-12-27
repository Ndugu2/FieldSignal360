"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Search,
  ShoppingCart,
  Truck,
  CheckSquare,
  Wallet,
  ArrowRight,
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useAppData } from "@/contexts/AppDataContext"

function buyerStatusClass(status: string) {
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

export default function BuyerDashboard() {
  const { user } = useAuth()
  const { orders } = useAppData()
  const [search, setSearch] = useState("")

  const displayName =
    user?.role === "buyer" ? `${user.first_name} ${user.last_name}` : "Mary Wanyama"

  const inTransitCount = orders.filter((o) => o.status === "In Transit" || o.status === "Confirmed").length
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length
  const totalSpentM = (orders.reduce((sum, o) => sum + o.total, 0) / 1_000_000).toFixed(1)

  const kpis = [
    { label: "Total Orders", value: String(orders.length), icon: ShoppingCart },
    { label: "In Transit", value: String(inTransitCount), icon: Truck },
    { label: "Delivered", value: String(deliveredCount), icon: CheckSquare },
    { label: "Total Spent", value: `UGX ${totalSpentM}M`, icon: Wallet },
  ]

  const filteredOrders = orders
    .filter(
      (o) =>
        o.item.toLowerCase().includes(search.toLowerCase()) ||
        o.counterparty.toLowerCase().includes(search.toLowerCase()) ||
        o.district.toLowerCase().includes(search.toLowerCase())
    )
    .slice(0, 4)

  return (
    <div className="space-y-6">
      {/* Header (Screen 6) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            Welcome, {displayName}!
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            Find the best produce for your business.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#6B8476] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#D4E2D9] text-sm text-[#0B2E1E] placeholder:text-[#7A9083] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
          />
        </div>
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
              <div className="w-11 h-11 rounded-xl bg-[#E6F5EC] flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-[#0E7A3D]" />
              </div>
              <p className="text-2xl font-extrabold text-[#063B22]">{kpi.value}</p>
              <p className="text-xs font-medium text-[#5A7265] mt-1">{kpi.label}</p>
            </div>
          )
        })}
      </div>

      {/* Lower Split: My Orders + Promo Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-[#063B22]">My Orders</h2>
            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#118A44] hover:text-[#063B22]"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {filteredOrders.map((order) => (
              <Link
                key={order.id}
                href="/dashboard/orders"
                className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#F7FAF8] border border-[#E8F0EB] hover:border-[#C7E0D0] transition-colors"
              >
                <Image
                  src={order.image}
                  alt={order.item}
                  width={56}
                  height={56}
                  unoptimized
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-[#063B22] truncate">
                    {order.item} ({order.quantity})
                  </p>
                  <p className="text-xs text-[#5A7265] truncate">
                    {order.counterparty} • {order.district}
                  </p>
                  <span
                    className={`mt-1.5 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${buyerStatusClass(order.status)}`}
                  >
                    {order.status}
                  </span>
                </div>
                <span className="text-xs font-medium text-[#6B8476] shrink-0">
                  {order.date}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Promo Growth Card */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden shadow-md border border-[#DCE8DF] min-h-[260px] flex flex-col justify-end">
          <Image
            src="/images/buyer-banner.jpg"
            alt="Growing crops under golden sunlight"
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#063B22]/95 via-[#063B22]/55 to-transparent" />
          <div className="relative z-10 p-6 sm:p-7 text-white">
            <h3 className="text-2xl font-extrabold leading-tight">
              Grow Your
              <br />
              Business
            </h3>
            <p className="text-sm text-emerald-100 mt-1.5">
              with FieldSignal 360
            </p>
            <Link
              href="/marketplace"
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#063B22] hover:bg-[#E6F5EC] text-xs font-bold shadow transition-colors"
            >
              Learn More <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
