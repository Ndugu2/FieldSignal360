"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  Search,
  Bell,
  Star,
  MapPin,
  X,
  CheckCircle2,
  Package,
  SlidersHorizontal,
  ShieldCheck,
  Calendar,
  User,
} from "lucide-react"
import { BrandLogo } from "@/components/ui/BrandLogo"
import { ThemeToggle } from "@/components/ui/ThemeToggle"
import {
  MARKETPLACE_PRODUCTS,
  EASTERN_UGANDA_DISTRICTS,
  CROP_CATEGORIES_META,
  getCategoryMeta,
  getCropImage,
} from "@/lib/mock-data"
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

function daysSince(dateStr?: string): number {
  if (!dateStr) return 999
  const diffMs = new Date("2026-12-24T18:00:00Z").getTime() - new Date(dateStr).getTime()
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)))
}

function MarketplaceContent() {
  const { user, isAuthenticated } = useAuth()
  const searchParams = useSearchParams()
  const initialCatParam = searchParams.get("category")

  const resolvedInitialCategory = initialCatParam
    ? CROP_CATEGORIES_META.find(
        (c) =>
          c.id.toLowerCase() === initialCatParam.toLowerCase() ||
          c.name.toLowerCase() === initialCatParam.toLowerCase()
      )?.name || "All produce"
    : "All produce"

  const [products, setProducts] = useState<ProduceListing[]>(MARKETPLACE_PRODUCTS)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState(resolvedInitialCategory)

  // Location & Additional Filters (live instant filtering)
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([])
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [minQty, setMinQty] = useState("0")
  const [harvestWindow, setHarvestWindow] = useState("any")
  const [methodFilter, setMethodFilter] = useState<"all" | "Organic" | "Conventional">("all")
  const [formFilter, setFormFilter] = useState<"all" | "Fresh" | "Dried" | "Processed">("all")
  const [supplierFilter, setSupplierFilter] = useState("All suppliers")
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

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

  const suppliers = useMemo(() => {
    const names = Array.from(
      new Set(products.map((p) => p.farmer_name).filter(Boolean) as string[])
    ).sort()
    return names
  }, [products])

  const toggleDistrict = (district: string) => {
    setSelectedDistricts((prev) =>
      prev.includes(district)
        ? prev.filter((d) => d !== district)
        : [...prev, district]
    )
  }

  const clearFilters = () => {
    setSearchQuery("")
    setActiveCategory("All produce")
    setSelectedDistricts([])
    setMinPrice("")
    setMaxPrice("")
    setMinQty("0")
    setHarvestWindow("any")
    setMethodFilter("all")
    setFormFilter("all")
    setSupplierFilter("All suppliers")
  }

  const activeCategoryMeta =
    activeCategory !== "All produce" ? getCategoryMeta(activeCategory) : null

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase()
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.district?.toLowerCase().includes(q) ||
      p.farmer_name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q)

    const matchesCategory =
      activeCategory === "All produce" || p.category === activeCategory

    const matchesDistrict =
      selectedDistricts.length === 0 ||
      (p.district ? selectedDistricts.includes(p.district) : false)

    const matchesMin = !minPrice || p.price_per_unit >= Number(minPrice)
    const matchesMax = !maxPrice || p.price_per_unit <= Number(maxPrice)
    const matchesQty = p.available_quantity >= Number(minQty || 0)

    const ageDays = daysSince(p.harvest_date)
    const matchesHarvest =
      harvestWindow === "any" ||
      (harvestWindow === "3" && ageDays <= 3) ||
      (harvestWindow === "7" && ageDays <= 7) ||
      (harvestWindow === "30" && ageDays <= 30)

    const matchesMethod =
      methodFilter === "all" ||
      (p.is_method_verified === true && p.farming_method === methodFilter)

    const matchesForm =
      formFilter === "all" || p.product_form === formFilter

    const matchesSupplier =
      supplierFilter === "All suppliers" || p.farmer_name === supplierFilter

    return (
      matchesSearch &&
      matchesCategory &&
      matchesDistrict &&
      matchesMin &&
      matchesMax &&
      matchesQty &&
      matchesHarvest &&
      matchesMethod &&
      matchesForm &&
      matchesSupplier
    )
  })

  const activeFilterCount =
    selectedDistricts.length +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (minQty !== "0" ? 1 : 0) +
    (harvestWindow !== "any" ? 1 : 0) +
    (methodFilter !== "all" ? 1 : 0) +
    (formFilter !== "all" ? 1 : 0) +
    (supplierFilter !== "All suppliers" ? 1 : 0)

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

  const filtersPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-extrabold text-[#063B22] flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#118A44]" />
          Filters
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-[10px] font-bold">
              {activeFilterCount}
            </span>
          )}
        </h3>
        <button
          onClick={clearFilters}
          className="text-xs font-semibold text-[#118A44] hover:underline"
        >
          Reset all
        </button>
      </div>

      {/* Location filters (Eastern Uganda) */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-[#063B22]">
          Location filters
        </label>
        <div className="flex flex-wrap gap-1.5">
          {EASTERN_UGANDA_DISTRICTS.map((district) => {
            const active = selectedDistricts.includes(district)
            return (
              <button
                key={district}
                type="button"
                onClick={() => toggleDistrict(district)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors border ${
                  active
                    ? "bg-[#0E7A3D] border-[#0E7A3D] text-white"
                    : "bg-[#FAFDFB] border-[#DCE8DF] text-[#375245] hover:bg-[#E6F5EC]"
                }`}
              >
                {district}
              </button>
            )
          })}
        </div>
      </div>

      {/* Price range */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#063B22]">
          Price range (UGX)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full h-9 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
          />
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full h-9 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
          />
        </div>
      </div>

      {/* Available quantity */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#063B22]">
          Available quantity
        </label>
        <select
          value={minQty}
          onChange={(e) => setMinQty(e.target.value)}
          className="w-full h-9 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
        >
          <option value="0">Any quantity</option>
          <option value="250">250+ units</option>
          <option value="500">500+ units</option>
          <option value="1000">1,000+ units</option>
        </select>
      </div>

      {/* Harvest date */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#063B22]">
          Harvest date
        </label>
        <select
          value={harvestWindow}
          onChange={(e) => setHarvestWindow(e.target.value)}
          className="w-full h-9 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
        >
          <option value="any">Any harvest date</option>
          <option value="3">Last 3 days</option>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
        </select>
      </div>

      {/* Organic / conventional (where verified) */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#063B22]">
          Organic / conventional (verified)
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {([
            { id: "all", label: "All" },
            { id: "Organic", label: "Organic" },
            { id: "Conventional", label: "Conv." },
          ] as const).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMethodFilter(opt.id)}
              className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors border ${
                methodFilter === opt.id
                  ? "bg-[#0E7A3D] border-[#0E7A3D] text-white"
                  : "bg-[#FAFDFB] border-[#DCE8DF] text-[#375245] hover:bg-[#E6F5EC]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Fresh / dried / processed */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#063B22]">
          Fresh / dried / processed
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {(["all", "Fresh", "Dried", "Processed"] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setFormFilter(opt)}
              className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors border ${
                formFilter === opt
                  ? "bg-[#0E7A3D] border-[#0E7A3D] text-white"
                  : "bg-[#FAFDFB] border-[#DCE8DF] text-[#375245] hover:bg-[#E6F5EC]"
              }`}
            >
              {opt === "all" ? "All forms" : opt}
            </button>
          ))}
        </div>
      </div>

      {/* Farmer or supplier */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#063B22]">
          Farmer or supplier
        </label>
        <select
          value={supplierFilter}
          onChange={(e) => setSupplierFilter(e.target.value)}
          className="w-full h-9 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
        >
          <option value="All suppliers">All suppliers</option>
          {suppliers.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F2F6F3] flex flex-col">
      {/* Top Marketplace Header */}
      <header className="bg-white border-b border-[#E2EBE5] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-3 sm:gap-5">
          <Link href="/" className="shrink-0">
            <BrandLogo variant="dark" size="sm" />
          </Link>

          <div className="flex-1 max-w-lg relative hidden sm:block">
            <Search className="w-4 h-4 text-[#6B8476] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search maize, beans, tomatoes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F3F7F4] border border-[#DCE8DF] text-sm text-[#0B2E1E] placeholder:text-[#7A9083] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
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
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 space-y-6">
        {/* Title + Search (mobile) + All produce / Category emoji strip */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
                FieldSignal 360 Marketplace
              </h1>
              <p className="text-sm text-[#5A7265] mt-0.5">
                {activeCategory === "All produce"
                  ? "All produce — fresh, dried, and processed crops across Eastern Uganda."
                  : `${activeCategory} — ${activeCategoryMeta?.marketSegment}`}
              </p>
            </div>
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#DCE8DF] text-xs font-bold text-[#063B22] self-start"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#118A44]" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>
          </div>

          <div className="sm:hidden relative">
            <Search className="w-4 h-4 text-[#6B8476] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search maize, beans, tomatoes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#DCE8DF] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
            />
          </div>

          {/* Emoji Category Chips */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveCategory("All produce")}
              className={`shrink-0 px-4 py-2.5 rounded-2xl border text-sm font-bold transition-all ${
                activeCategory === "All produce"
                  ? "bg-[#0E7A3D] border-[#0E7A3D] text-white shadow-sm"
                  : "bg-white border-[#E2EBE5] text-[#063B22] hover:border-[#118A44]"
              }`}
            >
              All produce
            </button>
            {CROP_CATEGORIES_META.map((cat) => {
              const isActive = activeCategory === cat.name
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(isActive ? "All produce" : cat.name)}
                  className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-sm font-bold transition-all ${
                    isActive
                      ? "bg-[#0E7A3D] border-[#0E7A3D] text-white shadow-sm"
                      : "bg-white border-[#E2EBE5] text-[#063B22] hover:border-[#118A44]"
                  }`}
                >
                  <span className="text-base leading-none">{cat.emoji}</span>
                  <span>{cat.shortName}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Grid + Filter Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Products Grid */}
          <div className="lg:col-span-9 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs sm:text-sm font-semibold text-[#4A6557]">
                Showing <span className="font-extrabold text-[#063B22]">{filteredProducts.length}</span> listings
                {selectedDistricts.length > 0 && ` in ${selectedDistricts.join(", ")}`}
              </p>
              {activeFilterCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="text-xs font-semibold text-[#118A44] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E2EBE5] p-12 text-center">
                <Package className="w-10 h-10 text-[#9AB3A4] mx-auto mb-3" />
                <p className="font-bold text-[#063B22]">No produce matches your filters</p>
                <p className="text-sm text-[#5A7265] mt-1">
                  Try clearing one or more district, price, harvest date, or method filters.
                </p>
                <button
                  onClick={clearFilters}
                  className="mt-4 px-5 py-2 rounded-xl bg-[#0E7A3D] text-white text-sm font-semibold hover:bg-[#0B6231]"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProducts.map((product) => {
                  const catMeta = getCategoryMeta(product.category)
                  return (
                    <div
                      key={product.id}
                      className="bg-white rounded-2xl overflow-hidden border border-[#E2EBE5] shadow-sm hover:shadow-md transition-all flex flex-col group"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#F3F7F4]">
                        <img
                          src={parseImage(product)}
                          alt={product.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[#063B22] text-[10px] font-bold shadow-xs">
                          {catMeta.emoji} {catMeta.shortName}
                        </span>
                        {product.product_form && (
                          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#063B22]/85 text-white text-[10px] font-semibold">
                            {product.product_form}
                          </span>
                        )}
                      </div>

                      <div className="p-4 flex flex-col flex-1 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-extrabold text-[#063B22] text-sm leading-snug">
                            {product.title}
                          </h3>
                          <div className="flex items-center gap-0.5 text-xs font-semibold text-[#375245] shrink-0">
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                            <span>{product.rating ?? 4.7}</span>
                          </div>
                        </div>

                        <p className="text-base font-extrabold text-[#118A44]">
                          UGX {product.price_per_unit.toLocaleString()}/{product.unit}
                        </p>

                        <div className="space-y-1 text-xs text-[#5A7265]">
                          <p className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#118A44] shrink-0" />
                            <span>{product.district}</span>
                            <span>•</span>
                            <span>{product.available_quantity.toLocaleString()} {product.unit}</span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-[#118A44] shrink-0" />
                            <span className="truncate">{product.farmer_name}</span>
                          </p>
                          {product.harvest_date && (
                            <p className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-[#118A44] shrink-0" />
                              <span>Harvested {product.harvest_date}</span>
                            </p>
                          )}
                        </div>

                        {product.is_method_verified && product.farming_method && (
                          <div className="pt-0.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-[10px] font-bold">
                              <ShieldCheck className="w-3 h-3" />
                              Verified {product.farming_method}
                            </span>
                          </div>
                        )}

                        <button
                          onClick={() => {
                            setSelectedProduct(product)
                            setOrderQty(String(product.min_order_quantity ?? 10))
                            setOrderPlaced(false)
                          }}
                          className="mt-auto pt-2 w-full py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-xs font-semibold transition-colors"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sticky top-[88px]">
            {filtersPanel}
          </aside>
        </div>
      </main>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/45 backdrop-blur-[1px] flex justify-end"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-full max-w-xs h-full bg-white p-5 overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-lg text-[#5A7265] hover:bg-[#F3F7F4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filtersPanel}
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-[#0E7A3D] text-white text-sm font-semibold"
            >
              Show {filteredProducts.length} Listings
            </button>
          </div>
        </div>
      )}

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
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-xs font-semibold">
                          {getCategoryMeta(selectedProduct.category).emoji} {selectedProduct.category}
                        </span>
                        {selectedProduct.product_form && (
                          <span className="px-2 py-0.5 rounded-full bg-[#F3F7F4] text-[#375245] text-xs font-semibold">
                            {selectedProduct.product_form}
                          </span>
                        )}
                      </div>
                      <h3 className="text-2xl font-extrabold text-[#063B22]">
                        {selectedProduct.title}
                      </h3>
                      <p className="text-xs text-[#5A7265] mt-0.5">
                        Sold by <strong>{selectedProduct.farmer_name || "Verified Farmer"}</strong> in{" "}
                        {selectedProduct.district}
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
                      <p className="text-[#5A7265]">Harvest Date</p>
                      <p className="font-bold text-[#063B22] mt-0.5">
                        {selectedProduct.harvest_date || "Recent harvest"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#5A7265]">Farming Method</p>
                      <p className="font-bold text-[#063B22] mt-0.5">
                        {selectedProduct.farming_method || "Conventional"}{" "}
                        {selectedProduct.is_method_verified ? "(Verified)" : "(Unverified)"}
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

export default function MarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F2F6F3] flex items-center justify-center text-sm font-medium text-[#4A6557]">
          Loading marketplace...
        </div>
      }
    >
      <MarketplaceContent />
    </Suspense>
  )
}
