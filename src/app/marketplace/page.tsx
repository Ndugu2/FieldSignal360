"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  Search,
  Bell,
  Star,
  ArrowRight,
  MapPin,
  X,
  CheckCircle2,
  Package,
  SlidersHorizontal,
} from "lucide-react"
import { BrandLogo } from "@/components/ui/BrandLogo"
import { MARKETPLACE_PRODUCTS, UGANDA_DISTRICTS, PRODUCE_CATEGORIES, getCropImage } from "@/lib/mock-data"
import { useAuth } from "@/contexts/AuthContext"
import type { ProduceListing } from "@/types"

function parseImage(product: ProduceListing): string {
  try {
    const parsed = product.images ? JSON.parse(product.images) : []
    if (Array.isArray(parsed) && parsed.length > 0) return parsed[0]
  } catch {
    // fallback
  }
  return getCropImage(product.title)
}

export default function MarketplacePage() {
  const { user, isAuthenticated } = useAuth()
  const [products, setProducts] = useState<ProduceListing[]>(MARKETPLACE_PRODUCTS)
  const [searchQuery, setSearchQuery] = useState("")
  const [topDistrict, setTopDistrict] = useState("All Districts")

  // Sidebar filter state
  const [filterDistrict, setFilterDistrict] = useState("All Districts")
  const [filterCategory, setFilterCategory] = useState("All Categories")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")

  // Applied filters
  const [appliedDistrict, setAppliedDistrict] = useState("All Districts")
  const [appliedCategory, setAppliedCategory] = useState("All Categories")
  const [appliedMin, setAppliedMin] = useState<number | null>(null)
  const [appliedMax, setAppliedMax] = useState<number | null>(null)

  // Modal state
  const [selectedProduct, setSelectedProduct] = useState<ProduceListing | null>(null)
  const [orderQty, setOrderQty] = useState("20")
  const [orderPlaced, setOrderPlaced] = useState(false)

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
          setProducts(json.data)
        }
      })
      .catch(() => {
        // use initial mock data
      })
  }, [])

  const applyFilters = () => {
    setAppliedDistrict(filterDistrict)
    setTopDistrict(filterDistrict)
    setAppliedCategory(filterCategory)
    setAppliedMin(minPrice ? Number(minPrice) : null)
    setAppliedMax(maxPrice ? Number(maxPrice) : null)
  }

  const clearFilters = () => {
    setSearchQuery("")
    setTopDistrict("All Districts")
    setFilterDistrict("All Districts")
    setFilterCategory("All Categories")
    setMinPrice("")
    setMaxPrice("")
    setAppliedDistrict("All Districts")
    setAppliedCategory("All Categories")
    setAppliedMin(null)
    setAppliedMax(null)
  }

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase()
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.district?.toLowerCase().includes(q) ||
      p.farmer_name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q)

    const activeDist = appliedDistrict !== "All Districts" ? appliedDistrict : topDistrict
    const matchesDistrict =
      activeDist === "All Districts" || p.district === activeDist

    const matchesCategory =
      appliedCategory === "All Categories" || p.category === appliedCategory

    const matchesMin = appliedMin === null || p.price_per_unit >= appliedMin
    const matchesMax = appliedMax === null || p.price_per_unit <= appliedMax

    return matchesSearch && matchesDistrict && matchesCategory && matchesMin && matchesMax
  })

  const dashboardHref =
    user?.role === "buyer"
      ? "/dashboard/buyer"
      : user?.role === "ngo"
      ? "/dashboard/ngo"
      : user?.role === "admin"
      ? "/dashboard/admin"
      : "/dashboard"

  const initials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase()
    : "MW"

  return (
    <div className="min-h-screen bg-[#F2F6F3] flex flex-col">
      {/* Top Marketplace Header (Screen 4) */}
      <header className="bg-white border-b border-[#E2EBE5] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-3 sm:gap-5">
          <Link href="/" className="shrink-0">
            <BrandLogo variant="dark" size="sm" />
          </Link>

          <div className="flex-1 max-w-md relative hidden sm:block">
            <Search className="w-4 h-4 text-[#6B8476] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search for produce..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F3F7F4] border border-[#DCE8DF] text-sm text-[#0B2E1E] placeholder:text-[#7A9083] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <select
              value={topDistrict}
              onChange={(e) => {
                setTopDistrict(e.target.value)
                setFilterDistrict(e.target.value)
                setAppliedDistrict(e.target.value)
              }}
              className="h-9 px-3 rounded-xl border border-[#DCE8DF] bg-white text-xs sm:text-sm font-medium text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
            >
              <option value="All Districts">All Districts</option>
              {UGANDA_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <button
              className="relative p-2 rounded-full text-[#375245] hover:bg-[#F2F6F3]"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>

            <Link
              href={isAuthenticated ? dashboardHref : "/login"}
              className="w-9 h-9 rounded-full bg-[#0E7A3D] text-white font-bold text-xs flex items-center justify-center shrink-0 hover:bg-[#0B6231] transition-colors"
              title={isAuthenticated ? "Go to Dashboard" : "Sign In"}
            >
              {initials}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
        {/* Mobile search */}
        <div className="sm:hidden mb-4 relative">
          <Search className="w-4 h-4 text-[#6B8476] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search for produce..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#DCE8DF] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Column */}
          <div className="lg:col-span-9 space-y-6">
            {/* Hero Banner */}
            <div className="relative rounded-2xl overflow-hidden shadow-sm border border-[#DCE8DF] h-[200px] sm:h-[225px] bg-[#063B22]">
              <img
                src="/images/marketplace-banner.jpg"
                alt="Fresh produce farmland"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#063B22]/90 via-[#063B22]/55 to-transparent" />
              <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-center max-w-md text-white">
                <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  Fresh Produce,
                  <br />
                  Great Prices
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100 mt-2">
                  Support local farmers and get the best deals.
                </p>
                <a
                  href="#produce-grid"
                  className="mt-4 inline-flex items-center gap-2 self-start px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#118A44] text-white text-xs sm:text-sm font-semibold shadow-md transition-colors"
                >
                  Browse Products
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Available Produce */}
            <section id="produce-grid">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-extrabold text-[#063B22]">
                  Available Produce
                </h2>
                <span className="text-xs font-medium text-[#5A7265]">
                  {filteredProducts.length} listings found
                </span>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E2EBE5] p-12 text-center">
                  <Package className="w-10 h-10 text-[#9AB3A4] mx-auto mb-3" />
                  <p className="font-semibold text-[#063B22]">No produce matches your filters</p>
                  <p className="text-sm text-[#5A7265] mt-1">
                    Try adjusting the district, category, or price range.
                  </p>
                  <button
                    onClick={clearFilters}
                    className="mt-4 px-5 py-2 rounded-xl bg-[#0E7A3D] text-white text-sm font-semibold hover:bg-[#0B6231]"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {filteredProducts.map((product) => (
                    <div
                      key={product.id}
                      className="bg-white rounded-2xl overflow-hidden border border-[#E2EBE5] shadow-sm hover:shadow-md transition-all flex flex-col group"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#F3F7F4]">
                        <img
                          src={parseImage(product)}
                          alt={product.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-3.5 flex flex-col flex-1">
                        <h3 className="font-bold text-[#063B22] text-sm truncate">
                          {product.title}
                        </h3>
                        <p className="text-sm font-extrabold text-[#118A44] mt-0.5">
                          UGX {product.price_per_unit.toLocaleString()}/{product.unit}
                        </p>
                        <p className="text-xs text-[#5A7265] mt-0.5 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#118A44]" />
                          {product.district || "Kampala"}
                        </p>
                        <div className="flex items-center gap-1 mt-2 text-xs font-medium text-[#375245]">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          <span>{product.rating ?? 4.7}</span>
                          <span className="text-[#7A9083]">({product.reviews_count ?? 12})</span>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedProduct(product)
                            setOrderQty(String(product.min_order_quantity ?? 10))
                            setOrderPlaced(false)
                          }}
                          className="mt-3 w-full py-2 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-xs font-semibold transition-colors"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Filters Panel (Screen 4) */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sticky top-[88px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-[#063B22] flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#118A44]" />
                Filters
              </h3>
              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-[#118A44] hover:underline"
              >
                Reset
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#375245] mb-1.5">
                  District
                </label>
                <select
                  value={filterDistrict}
                  onChange={(e) => setFilterDistrict(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                >
                  <option value="All Districts">All Districts</option>
                  {UGANDA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#375245] mb-1.5">
                  Price Range (UGX)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Any"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                  />
                  <input
                    type="number"
                    placeholder="Any"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#375245] mb-1.5">
                  Category
                </label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                >
                  <option value="All Categories">All Categories</option>
                  {PRODUCE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={applyFilters}
                className="w-full h-10 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </aside>
        </div>
      </main>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#DCE8DF]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-[#F2F6F3]">
              <img
                src={parseImage(selectedProduct)}
                alt={selectedProduct.title}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 text-[#063B22] flex items-center justify-center shadow"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {orderPlaced ? (
                <div className="text-center py-6 space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-[#118A44] mx-auto" />
                  <h3 className="text-xl font-extrabold text-[#063B22]">
                    Order Request Sent!
                  </h3>
                  <p className="text-sm text-[#4A6557]">
                    {selectedProduct.farmer_name || "The farmer"} has received your request for{" "}
                    <strong>
                      {orderQty} {selectedProduct.unit}
                    </strong>{" "}
                    of {selectedProduct.title}.
                  </p>
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="mt-2 px-6 py-2.5 rounded-xl bg-[#0E7A3D] text-white text-sm font-semibold"
                  >
                    Back to Marketplace
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-xs font-semibold mb-1.5">
                        {selectedProduct.category || "Fresh Produce"} • Grade{" "}
                        {selectedProduct.quality_grade || "A"}
                      </span>
                      <h3 className="text-2xl font-extrabold text-[#063B22]">
                        {selectedProduct.title}
                      </h3>
                      <p className="text-xs text-[#5A7265] mt-0.5">
                        Sold by <strong>{selectedProduct.farmer_name || "Verified Farmer"}</strong> in{" "}
                        {selectedProduct.district || "Kampala"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xl font-extrabold text-[#118A44]">
                        UGX {selectedProduct.price_per_unit.toLocaleString()}
                      </p>
                      <p className="text-xs text-[#5A7265]">per {selectedProduct.unit}</p>
                    </div>
                  </div>

                  <p className="text-sm text-[#3D594B] leading-relaxed">
                    {selectedProduct.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F3F7F4] text-xs">
                    <div>
                      <p className="text-[#5A7265]">Available Stock</p>
                      <p className="font-bold text-[#063B22] mt-0.5">
                        {selectedProduct.available_quantity.toLocaleString()} {selectedProduct.unit}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#5A7265]">Buyer Rating</p>
                      <p className="font-bold text-[#063B22] mt-0.5 flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        {selectedProduct.rating ?? 4.7} ({selectedProduct.reviews_count ?? 12} reviews)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-end gap-3 pt-1">
                    <div className="w-32">
                      <label className="block text-xs font-semibold text-[#375245] mb-1">
                        Quantity ({selectedProduct.unit})
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={selectedProduct.available_quantity}
                        value={orderQty}
                        onChange={(e) => setOrderQty(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                      />
                    </div>
                    <button
                      onClick={() => setOrderPlaced(true)}
                      className="flex-1 h-10 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm transition-colors"
                    >
                      Request Order • UGX{" "}
                      {(
                        Math.max(1, Number(orderQty) || 1) * selectedProduct.price_per_unit
                      ).toLocaleString()}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
