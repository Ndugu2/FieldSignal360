"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  Package,
  Edit,
  Trash2,
  Eye,
  Power,
  Loader2,
  CheckCircle2,
  X,
  Search,
  Filter,
} from "lucide-react"
import Image from "next/image"
import { useAuth } from "@/contexts/AuthContext"
import { getCropImage } from "@/lib/mock-data"
import type { ProduceListing } from "@/types"

export default function ListingsPage() {
  const { token } = useAuth()
  const router = useRouter()
  const [listings, setListings] = useState<ProduceListing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<{ [key: number]: boolean }>({})
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all")

  useEffect(() => {
    if (!token) return
    const fetchListings = async () => {
      setIsLoading(true)
      try {
        const res = await fetch("/api/listings", {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data?.success && Array.isArray(data.data)) {
          setListings(data.data)
        }
      } catch {
        setError("Failed to load listings")
      } finally {
        setIsLoading(false)
      }
    }
    fetchListings()
  }, [token])

  const filteredListings = listings.filter((l) => {
    const matchesSearch =
      !searchQuery ||
      l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.district?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && l.is_active) ||
      (statusFilter === "inactive" && !l.is_active)
    return matchesSearch && matchesStatus
  })

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    setActionLoading((prev) => ({ ...prev, [id]: true }))
    setError("")
    setSuccess("")

    try {
      const res = await fetch(`/api/listings/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ is_active: !currentStatus }),
      })
      const data = await res.json()
      if (data?.success && data.data) {
        setListings((prev) =>
          prev.map((l) => (l.id === id ? { ...l, is_active: !currentStatus } : l))
        )
        setSuccess(`Listing ${!currentStatus ? "activated" : "deactivated"}`)
        setTimeout(() => setSuccess(""), 3000)
      } else {
        setError(data.error || "Failed to update listing")
      }
    } catch {
      setError("Failed to update listing")
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }))
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this listing? This action cannot be undone.")) return

    setActionLoading((prev) => ({ ...prev, [id]: true }))
    setError("")
    setSuccess("")

    try {
      const res = await fetch(`/api/listings/${id}`, {
        method: "DELETE",
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      })
      const data = await res.json()
      if (data?.success) {
        setListings((prev) => prev.filter((l) => l.id !== id))
        setSuccess("Listing deleted successfully")
        setTimeout(() => setSuccess(""), 3000)
      } else {
        setError(data.error || "Failed to delete listing")
      }
    } catch {
      setError("Failed to delete listing")
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }))
    }
  }

  const parseImages = (product: ProduceListing): string[] => {
    try {
      const arr = product.images ? JSON.parse(product.images) : []
      if (Array.isArray(arr) && arr.length > 0) return arr
    } catch {
      // fallback
    }
    return [getCropImage(product.title)]
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#118A44] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">My Listings</h1>
          <p className="text-sm text-[#4A6557] mt-1">Manage your produce listings, edit details, and control visibility.</p>
        </div>
        <button
          onClick={() => router.push("/dashboard/add-product")}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm self-start sm:self-auto"
        >
          <Package className="w-4 h-4" />
          Add New Listing
        </button>
      </div>

      {success && (
        <div className="px-4 py-3 rounded-xl bg-[#E6F5EC] border border-[#B2E2C5] text-[#063B22] text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-[#118A44]" />
          {success}
        </div>
      )}

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <X className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5A7265]" />
          <input
            placeholder="Search by name or district..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#5A7265]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
            className="h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {filteredListings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2EBE5] p-8 text-center">
          <Package className="w-12 h-12 text-[#8FB09E] mx-auto mb-3" />
          <p className="text-[#5A7265]">
            {listings.length === 0
              ? "No listings yet. Click &quot;Add New Listing&quot; to get started."
              : "No listings match your filters."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredListings.map((listing) => {
            const images = parseImages(listing)
            const mainImage = images[0]
            return (
              <div
                key={listing.id}
                className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm overflow-hidden"
              >
                <div className="relative h-40 bg-[#F2F6F3]">
                  <Image src={mainImage} alt={listing.title} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                  <div className="absolute top-2 right-2 flex gap-1">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        listing.is_active
                          ? "bg-[#E6F5EC] text-[#0E7A3D]"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {listing.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="text-base font-extrabold text-[#063B22]">{listing.title}</h3>
                    <p className="text-xs text-[#5A7265]">{listing.district}</p>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <p className="text-xs text-[#5A7265]">Price</p>
                      <p className="font-bold text-[#063B22]">UGX {listing.price_per_unit.toLocaleString()} / {listing.unit}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[#5A7265]">Available</p>
                      <p className="font-bold text-[#063B22]">{listing.available_quantity} {listing.unit}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-[#5A7265]">
                    <Eye className="w-3.5 h-3.5" />
                    {listing.views_count} views
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => router.push(`/marketplace/${listing.id}`)}
                      className="flex-1 py-2 rounded-lg border border-[#D4E2D9] text-xs font-semibold text-[#063B22] hover:bg-[#F3F7F4]"
                    >
                      View
                    </button>
                    <button
                      onClick={() => router.push(`/dashboard/add-product?edit=${listing.id}`)}
                      className="flex-1 py-2 rounded-lg border border-[#D4E2D9] text-xs font-semibold text-[#063B22] hover:bg-[#F3F7F4] flex items-center justify-center gap-1"
                    >
                      <Edit className="w-3 h-3" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleToggleStatus(listing.id, listing.is_active)}
                      disabled={actionLoading[listing.id]}
                      className="p-2 rounded-lg border border-[#D4E2D9] text-[#063B22] hover:bg-[#F3F7F4] disabled:opacity-60"
                      title={listing.is_active ? "Deactivate" : "Activate"}
                    >
                      {actionLoading[listing.id] ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Power className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(listing.id)}
                      disabled={actionLoading[listing.id]}
                      className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60"
                      title="Delete"
                    >
                      {actionLoading[listing.id] ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
