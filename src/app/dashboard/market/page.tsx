"use client"

import Link from "next/link"
import {
  Wallet,
  TrendingUp,
  Package,
  ArrowUpRight,
  Plus,
  CheckCircle2,
  Clock,
} from "lucide-react"

const INVENTORY = [
  { crop: "Tomatoes", stock: 75, qty: "500 kg", price: "UGX 1,500/kg", image: "/images/tomatoes.jpg" },
  { crop: "Maize", stock: 60, qty: "1,200 kg", price: "UGX 1,200/kg", image: "/images/maize.jpg" },
  { crop: "Beans", stock: 85, qty: "800 kg", price: "UGX 1,800/kg", image: "/images/beans.jpg" },
  { crop: "Cassava", stock: 48, qty: "1,500 kg", price: "UGX 1,000/kg", image: "/images/cassava.jpg" },
]

const PAYMENTS = [
  { id: "PAY-4021", buyer: "Mary Wanyama", item: "Beans (3 bags)", amount: "UGX 540,000", status: "Paid", date: "Today" },
  { id: "PAY-4019", buyer: "Kampala Grain Hub", item: "Maize (2 bags)", amount: "UGX 240,000", status: "Pending", date: "Yesterday" },
  { id: "PAY-4015", buyer: "Busoga Foods Ltd", item: "Cassava (5 bags)", amount: "UGX 500,000", status: "Paid", date: "2d ago" },
]

export default function MarketDashboardPage() {
  const kpis = [
    { label: "Daily Revenue", value: "UGX 420,000", change: "+12%", icon: Wallet },
    { label: "Weekly Revenue", value: "UGX 1,850,000", change: "+8%", icon: TrendingUp },
    { label: "Monthly Revenue", value: "UGX 4,800,000", change: "+15%", icon: Package },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            My Crops & Payments
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            Monitor crop stock levels, active listings, and UGX payout history.
          </p>
        </div>

        <Link
          href="/dashboard/add-product"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Produce
        </Link>
      </div>

      {/* Revenue KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#5A7265]">{item.label}</p>
                <div className="w-9 h-9 rounded-xl bg-[#E6F5EC] flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[#0E7A3D]" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-[#063B22] mt-2">{item.value}</p>
              <p className="mt-1 inline-flex items-center gap-0.5 text-xs font-bold text-[#118A44]">
                <ArrowUpRight className="w-3.5 h-3.5" />
                {item.change} from last period
              </p>
            </div>
          )
        })}
      </div>

      {/* Inventory & Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#063B22]">Crop Stock Levels</h2>
          {INVENTORY.map((item) => (
            <div
              key={item.crop}
              className="flex items-center gap-3.5 p-3 rounded-xl bg-[#F7FAF8] border border-[#E8F0EB]"
            >
              <img
                src={item.image}
                alt={item.crop}
                className="w-12 h-12 rounded-xl object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-bold text-sm text-[#063B22]">{item.crop}</span>
                  <span className="text-xs font-bold text-[#118A44]">{item.price}</span>
                </div>
                <div className="w-full h-2 bg-[#E2EBE5] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#118A44] rounded-full"
                    style={{ width: `${item.stock}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#5A7265] mt-1">{item.qty} available • {item.stock}% capacity</p>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-[#063B22] mb-4">Recent Payments & Invoices</h2>
          <div className="space-y-3">
            {PAYMENTS.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F7FAF8] border border-[#E8F0EB]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#063B22] truncate">
                    {p.item}
                  </p>
                  <p className="text-xs text-[#5A7265]">
                    {p.id} • {p.buyer} • {p.date}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-extrabold text-[#063B22]">{p.amount}</p>
                  <span
                    className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      p.status === "Paid"
                        ? "bg-[#E6F5EC] text-[#0E7A3D]"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {p.status === "Paid" ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
