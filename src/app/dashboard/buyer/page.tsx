"use client"

import { useState } from "react"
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

const BUYER_ORDERS = [
  {
    id: 1,
    item: "Maize (2 bags)",
    status: "Processing",
    time: "2h ago",
    supplier: "John Okello • Jinja",
    image: "/images/maize.jpg",
    statusClass: "bg-amber-100 text-amber-800",
  },
  {
    id: 2,
    item: "Beans (3 bags)",
    status: "Confirmed",
    time: "3h ago",
    supplier: "Beatrice Namukasa • Mbale",
    image: "/images/beans.jpg",
    statusClass: "bg-emerald-100 text-emerald-800",
  },
  {
    id: 3,
    item: "Tomatoes (5 crates)",
    status: "Delivered",
    time: "1d ago",
    supplier: "Sarah Nansubuga • Wakiso",
    image: "/images/tomatoes.jpg",
    statusClass: "bg-green-600 text-white",
  },
]

export default function BuyerDashboard() {
  const { user } = useAuth()
  const [search, setSearch] = useState("")

  const displayName =
    user?.role === "buyer" ? `${user.first_name} ${user.last_name}` : "Mary Wanyama"

  const kpis = [
    { label: "Total Orders", value: "5", icon: ShoppingCart },
    { label: "In Transit", value: "3", icon: Truck },
    { label: "Delivered", value: "2", icon: CheckSquare },
    { label: "Total Spent", value: "UGX 3.2M", icon: Wallet },
  ]

  const filteredOrders = BUYER_ORDERS.filter((o) =>
    o.item.toLowerCase().includes(search.toLowerCase()) ||
    o.supplier.toLowerCase().includes(search.toLowerCase())
  )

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
              <div
                key={order.id}
                className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#F7FAF8] border border-[#E8F0EB] hover:border-[#C7E0D0] transition-colors"
              >
                <img
                  src={order.image}
                  alt={order.item}
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-[#063B22] truncate">
                    {order.item}
                  </p>
                  <p className="text-xs text-[#5A7265] truncate">{order.supplier}</p>
                  <span
                    className={`mt-1.5 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${order.statusClass}`}
                  >
                    {order.status}
                  </span>
                </div>
                <span className="text-xs font-medium text-[#6B8476] shrink-0">
                  {order.time}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Promo Growth Card */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden shadow-md border border-[#DCE8DF] min-h-[260px] flex flex-col justify-end">
          <img
            src="/images/buyer-banner.jpg"
            alt="Growing crops under golden sunlight"
            className="absolute inset-0 w-full h-full object-cover"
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
