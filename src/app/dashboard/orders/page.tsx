"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Search,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle2,
  MapPin,
  Package,
  X,
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

type OrderStatus = "Pending" | "Confirmed" | "In Transit" | "Delivered" | "Cancelled"

interface OrderRecord {
  id: string
  item: string
  quantity: string
  total: number
  counterparty: string
  district: string
  date: string
  status: OrderStatus
  image: string
  notes: string
}

const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: "ORD-2401",
    item: "Maize",
    quantity: "2 bags (200 kg)",
    total: 240000,
    counterparty: "Kampala Grain Hub",
    district: "Kampala",
    date: "2h ago",
    status: "Pending",
    image: "/images/maize.jpg",
    notes: "Dry yellow maize, moisture under 13%.",
  },
  {
    id: "ORD-2400",
    item: "Beans",
    quantity: "3 bags (300 kg)",
    total: 540000,
    counterparty: "Mary Wanyama",
    district: "Mbale",
    date: "3h ago",
    status: "Confirmed",
    image: "/images/beans.jpg",
    notes: "Sorted red speckled beans packed in 100kg sacks.",
  },
  {
    id: "ORD-2398",
    item: "Tomatoes",
    quantity: "5 crates (150 kg)",
    total: 225000,
    counterparty: "Fresh Table Bistro",
    district: "Wakiso",
    date: "Yesterday",
    status: "In Transit",
    image: "/images/tomatoes.jpg",
    notes: "Morning dispatch via Jinja–Kampala highway.",
  },
  {
    id: "ORD-2395",
    item: "Cassava",
    quantity: "5 bags (500 kg)",
    total: 500000,
    counterparty: "Busoga Foods Ltd",
    district: "Iganga",
    date: "1d ago",
    status: "Delivered",
    image: "/images/cassava.jpg",
    notes: "Delivered and inspected at processing yard.",
  },
  {
    id: "ORD-2391",
    item: "Maize",
    quantity: "4 bags (400 kg)",
    total: 480000,
    counterparty: "Eastern Millers Co.",
    district: "Jinja",
    date: "3d ago",
    status: "Delivered",
    image: "/images/maize.jpg",
    notes: "Payment settled via MTN Mobile Money.",
  },
]

const STATUS_TABS: ("All" | OrderStatus)[] = [
  "All",
  "Pending",
  "Confirmed",
  "In Transit",
  "Delivered",
]

function statusStyle(status: OrderStatus): string {
  switch (status) {
    case "Pending":
      return "bg-amber-100 text-amber-800"
    case "Confirmed":
      return "bg-blue-100 text-blue-800"
    case "In Transit":
      return "bg-indigo-100 text-indigo-800"
    case "Delivered":
      return "bg-[#E6F5EC] text-[#0E7A3D]"
    case "Cancelled":
      return "bg-red-100 text-red-700"
  }
}

export default function OrdersPage() {
  const { user } = useAuth()
  const isBuyer = user?.role === "buyer"
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS)
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All")
  const [search, setSearch] = useState("")
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null)

  const filtered = orders.filter((o) => {
    const matchesStatus = statusFilter === "All" || o.status === statusFilter
    const q = search.trim().toLowerCase()
    const matchesQuery =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.item.toLowerCase().includes(q) ||
      o.counterparty.toLowerCase().includes(q) ||
      o.district.toLowerCase().includes(q)
    return matchesStatus && matchesQuery
  })

  const updateOrderStatus = (id: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: nextStatus } : o))
    )
    setSelectedOrder((prev) => (prev && prev.id === id ? { ...prev, status: nextStatus } : prev))
  }

  const counts = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "Pending").length,
    transit: orders.filter((o) => o.status === "In Transit" || o.status === "Confirmed").length,
    delivered: orders.filter((o) => o.status === "Delivered").length,
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            {isBuyer ? "My Orders" : "Orders Management"}
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            {isBuyer
              ? "Track purchases, delivery progress, and receipts from Ugandan farmers."
              : "Review incoming buyer requests, confirm dispatches, and monitor deliveries."}
          </p>
        </div>

        <Link
          href={isBuyer ? "/marketplace" : "/dashboard/add-product"}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm self-start sm:self-auto"
        >
          <Package className="w-4 h-4" />
          {isBuyer ? "Browse Produce" : "List New Produce"}
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Orders", value: counts.total, icon: ShoppingBag },
          { label: "Pending Action", value: counts.pending, icon: Clock },
          { label: "Active / In Transit", value: counts.transit, icon: Truck },
          { label: "Delivered", value: counts.delivered, icon: CheckCircle2 },
        ].map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 flex items-center gap-3.5"
            >
              <div className="w-11 h-11 rounded-xl bg-[#E6F5EC] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#0E7A3D]" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#063B22] leading-none">
                  {kpi.value}
                </p>
                <p className="text-xs font-medium text-[#5A7265] mt-1">{kpi.label}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Search & Status Filter */}
      <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                statusFilter === tab
                  ? "bg-[#0E7A3D] text-white"
                  : "bg-[#F3F7F4] text-[#375245] hover:bg-[#E6F5EC]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#6B8476] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search order ID, crop..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#FAFDFB] border border-[#D4E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F7FAF8] border-b border-[#E2EBE5] text-left text-xs uppercase tracking-wider text-[#5A7265]">
                <th className="py-3.5 px-4 font-semibold">Order</th>
                <th className="py-3.5 px-4 font-semibold">{isBuyer ? "Supplier" : "Buyer"}</th>
                <th className="py-3.5 px-4 font-semibold">District</th>
                <th className="py-3.5 px-4 font-semibold">Amount</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-[#EEF4F0] last:border-0 hover:bg-[#FAFCFB]"
                >
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={order.image}
                        alt={order.item}
                        className="w-11 h-11 rounded-xl object-cover shrink-0"
                      />
                      <div>
                        <p className="font-bold text-[#063B22]">
                          {order.item} <span className="text-xs font-medium text-[#6B8476]">({order.id})</span>
                        </p>
                        <p className="text-xs text-[#5A7265]">{order.quantity} • {order.date}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-[#1E3A2C]">
                    {order.counterparty}
                  </td>
                  <td className="py-3.5 px-4 text-[#5A7265]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#118A44]" />
                      {order.district}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-extrabold text-[#063B22]">
                    UGX {order.total.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyle(order.status)}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="px-3.5 py-1.5 rounded-lg border border-[#D4E2D9] hover:bg-[#E6F5EC] text-xs font-semibold text-[#063B22] transition-colors"
                    >
                      Details
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-[#5A7265]">
                    No orders match your current search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#DCE8DF] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={selectedOrder.image}
                  alt={selectedOrder.item}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div>
                  <h3 className="font-extrabold text-lg text-[#063B22]">
                    {selectedOrder.id}
                  </h3>
                  <p className="text-xs text-[#5A7265]">
                    {selectedOrder.item} • {selectedOrder.quantity}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg text-[#5A7265] hover:bg-[#F3F7F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#F7FAF8] border border-[#E4EEE8] space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5A7265]">{isBuyer ? "Supplier" : "Buyer"}</span>
                <span className="font-semibold text-[#063B22]">{selectedOrder.counterparty}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A7265]">Location</span>
                <span className="font-semibold text-[#063B22]">{selectedOrder.district}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A7265]">Total Value</span>
                <span className="font-extrabold text-[#118A44]">
                  UGX {selectedOrder.total.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-[#5A7265]">Status</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusStyle(selectedOrder.status)}`}
                >
                  {selectedOrder.status}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#4A6557] leading-relaxed">
              <strong>Order Notes:</strong> {selectedOrder.notes}
            </p>

            {!isBuyer && selectedOrder.status !== "Delivered" && (
              <div className="flex gap-2 pt-2">
                {selectedOrder.status === "Pending" && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, "Confirmed")}
                    className="flex-1 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-xs font-semibold"
                  >
                    Confirm Order
                  </button>
                )}
                {selectedOrder.status === "Confirmed" && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, "In Transit")}
                    className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    Mark In Transit
                  </button>
                )}
                {selectedOrder.status === "In Transit" && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, "Delivered")}
                    className="flex-1 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-xs font-semibold"
                  >
                    Mark Delivered
                  </button>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <Link
                href="/dashboard/messages"
                className="flex-1 text-center py-2.5 rounded-xl border border-[#D4E2D9] hover:bg-[#F3F7F4] text-xs font-semibold text-[#063B22]"
              >
                Message {isBuyer ? "Farmer" : "Buyer"}
              </Link>
              <Link
                href="/dashboard/invoices"
                className="flex-1 text-center py-2.5 rounded-xl border border-[#D4E2D9] hover:bg-[#F3F7F4] text-xs font-semibold text-[#063B22]"
              >
                View Invoice
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
