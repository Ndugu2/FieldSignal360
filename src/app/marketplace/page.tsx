"use client"

import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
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
  Heart,
  CheckCheck,
} from "lucide-react"
import { BrandLogo } from "@/components/ui/BrandLogo"
import { ThemeToggle } from "@/components/ui/ThemeToggle"
import {
  EASTERN_UGANDA_DISTRICTS,
  CROP_CATEGORIES_META,
  getCategoryMeta,
  getCropImage,
} from "@/lib/mock-data"
import { useAuth } from "@/contexts/AuthContext"
import { useAppData } from "@/contexts/AppDataContext"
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
  const diffMs = Date.now() - new Date(dateStr).getTime()
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)))
}

function MarketplaceContent() {
  const { user, isAuthenticated } = useAuth()
  const {
    products,
    savedIds,
    toggleSaved,
    placeOrder,
    notifications,
    unreadNotifications,
    markAllNotificationsRead,
  } = useAppData()

  const searchParams = useSearchParams()
  const initialCatParam = searchParams.get("category")

  const resolvedInitialCategory = initialCatParam
    ? CROP_CATEGORIES_META.find(
        (c) =>
          c.id.toLowerCase() === initialCatParam.toLowerCase() ||
          c.name.toLowerCase() === initialCatParam.toLowerCase()
      )?.name || "All produce"
    : "All produce"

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
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)

  // Modal state
  const [selectedProduct, setSelectedProduct] = useState<ProduceListing | null>(null)
  const [orderQty, setOrderQty] = useState("20")
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null)
  const [submittingOrder, setSubmittingOrder] = useState(false)

  // Escape closes modals/drawers; click-outside closes notifications
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProduct(null)
        setMobileFiltersOpen(false)
        setNotifOpen(false)
      }
    }
    const onClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("mousedown", onClickOutside)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("mousedown", onClickOutside)
    }
  }, [])

  const suppliers = useMemo(() => {
    return Array.from(
      new Set(products.map((p) => p.farmer_name).filter(Boolean) as string[])
    ).sort()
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

  const handleRequestOrder = async () => {
    if (!selectedProduct || submittingOrder) return
    setSubmittingOrder(true)
    try {
      const created = await placeOrder({
        product: selectedProduct,
        quantity: Math.max(1, Number(orderQty) || 1),
        buyerName: user ? `${user.first_name} ${user.last_name}` : "Mary Wanyama",
      })
      setOrderPlacedId(created.id)
    } finally {
      setSubmittingOrder(false)
    }
  }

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
          type="button"
          onClick={clearFilters}
          className="text-xs font-semibold text-[#118A44] hover:underline"
        >
          Reset all
        </button>
      </div>

      {/* Location filters (Eastern Uganda) */}
      <div className="space-y-2">
        <p className="block text-xs font-bold text-[#063B22]">Location filters</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by Eastern Uganda district">
          {EASTERN_UGANDA_DISTRICTS.map((district) => {
            const active = selectedDistricts.includes(district)
            return (
              <button
                key={district}
                type="button"
                aria-pressed={active}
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
        <p className="block text-xs font-bold text-[#063B22]">Price range (UGX)</p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            aria-label="Minimum price in UGX"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full h-9 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
          />
          <input
            type="number"
            aria-label="Maximum price in UGX"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full h-9 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
          />
        </div>
      </div>

      {/* Available quantity */}
      <div className="space-y-1.5">
        <label htmlFor="filter-qty" className="block text-xs font-bold text-[#063B22]">
          Available quantity
        </label>
        <select
          id="filter-qty"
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
        <label htmlFor="filter-harvest" className="block text-xs font-bold text-[#063B22]">
          Harvest date
        </label>
        <select
          id="filter-harvest"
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
        <p className="block text-xs font-bold text-[#063B22]">
          Organic / conventional (verified)
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {([
            { id: "all", label: "All" },
            { id: "Organic", label: "Organic" },
            { id: "Conventional", label: "Conv." },
          ] as const).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={methodFilter === opt.id}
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
        <p className="block text-xs font-bold text-[#063B22]">
          Fresh / dried / processed
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {(["all", "Fresh", "Dried", "Processed"] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              aria-pressed={formFilter === opt}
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
        <label htmlFor="filter-supplier" className="block text-xs font-bold text-[#063B22]">
          Farmer or supplier
        </label>
        <select
          id="filter-supplier"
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
              aria-label="Search produce"
              placeholder="Search maize, beans, tomatoes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F3F7F4] border border-[#DCE8DF] text-sm text-[#0B2E1E] placeholder:text-[#7A9083] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <ThemeToggle />

            {/* Live Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-full text-[#375245] hover:bg-[#F2F6F3]"
                aria-label="Notifications"
                aria-expanded={notifOpen}
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="fixed inset-x-3 top-[72px] sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2 sm:w-80 bg-white rounded-2xl shadow-xl border border-[#DCE8DF] overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-[#EEF4F0] flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#063B22]">Notifications</span>
                    {unreadNotifications > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#118A44] hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#EEF4F0]">
                    {notifications.slice(0, 5).map((n) => (
                      <Link
                        key={n.id}
                        href={n.href}
                        onClick={() => setNotifOpen(false)}
                        className={`block px-4 py-3 hover:bg-[#F7FAF8] transition-colors ${
                          !n.read ? "bg-[#E6F5EC]/60" : ""
                        }`}
                      >
                        <p className="text-xs font-bold text-[#063B22]">{n.title}</p>
                        <p className="text-xs text-[#5A7265] mt-0.5">{n.description}</p>
                        <p className="text-[10px] text-[#7A9083] mt-1">{n.time}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href={isAuthenticated ? dashboardHref : "/login"}
              className="w-9 h-9 rounded-full bg-[#0E7A3D] text-white font-bold text-xs flex items-center justify-center shrink-0 hover:bg-[#0B6231] transition-colors"
              title={isAuthenticated ? "Go to Dashboard" : "Sign In"}
              aria-label={isAuthenticated ? "Go to Dashboard" : "Sign In"}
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
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <Link
                href="/dashboard/favourite"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#DCE8DF] text-xs font-bold text-[#063B22] hover:bg-[#E6F5EC]"
              >
                <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                Saved ({savedIds.length})
              </Link>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#DCE8DF] text-xs font-bold text-[#063B22]"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#118A44]" />
                Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
              </button>
            </div>
          </div>

          <div className="sm:hidden relative">
            <Search className="w-4 h-4 text-[#6B8476] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search produce"
              placeholder="Search maize, beans, tomatoes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#DCE8DF] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
            />
          </div>

          {/* Emoji Category Chips */}
          <div className="sticky top-[68px] z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 py-2 flex items-center gap-2.5 overflow-x-auto bg-[#F2F6F3]/95 backdrop-blur border-y border-[#E2EBE5]/70">
            <button
              type="button"
              aria-pressed={activeCategory === "All produce"}
              onClick={() => setActiveCategory("All produce")}
              className={`shrink-0 px-4 py-2.5 rounded-xl border text-sm font-bold transition-all ${
                activeCategory === "All produce"
                  ? "bg-[#063B22] border-[#063B22] text-white shadow-md ring-2 ring-[#118A44]/25 ring-offset-1"
                  : "bg-white border-[#E2EBE5] text-[#063B22] hover:border-[#118A44] hover:bg-[#E6F5EC]"
              }`}
            >
              All produce
            </button>
            {CROP_CATEGORIES_META.map((cat) => {
              const isActive = activeCategory === cat.name
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(isActive ? "All produce" : cat.name)}
                  className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-bold transition-all ${
                    isActive
                      ? "bg-[#063B22] border-[#063B22] text-white shadow-md ring-2 ring-[#118A44]/25 ring-offset-1"
                      : "bg-white border-[#E2EBE5] text-[#063B22] hover:border-[#118A44] hover:bg-[#E6F5EC]"
                  }`}
                >
                  <span className="text-base leading-none">{cat.emoji}</span>
                  <span>{cat.shortName}</span>
                </button>
              )
            })}
          </div>

          {(activeCategory !== "All produce" ||
            searchQuery.trim() ||
            selectedDistricts.length > 0 ||
            minPrice ||
            maxPrice ||
            minQty !== "0" ||
            harvestWindow !== "any" ||
            methodFilter !== "all" ||
            formFilter !== "all" ||
            supplierFilter !== "All suppliers") && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1" aria-label="Active marketplace filters">
              {activeCategory !== "All produce" && (
                <button
                  type="button"
                  onClick={() => setActiveCategory("All produce")}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#063B22] text-white text-xs font-bold"
                  aria-label={`Remove ${activeCategory} category filter`}
                >
                  {activeCategoryMeta?.emoji} {activeCategory}
                  <X className="w-3 h-3" />
                </button>
              )}
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6F5EC] text-[#063B22] text-xs font-bold"
                  aria-label="Clear search"
                >
                  Search: {searchQuery.trim()}
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedDistricts.map((district) => (
                <button
                  key={district}
                  type="button"
                  onClick={() => toggleDistrict(district)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6F5EC] text-[#063B22] text-xs font-bold"
                  aria-label={`Remove ${district} district filter`}
                >
                  {district}
                  <X className="w-3 h-3" />
                </button>
              ))}
              {(minPrice || maxPrice) && (
                <button
                  type="button"
                  onClick={() => {
                    setMinPrice("")
                    setMaxPrice("")
                  }}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6F5EC] text-[#063B22] text-xs font-bold"
                  aria-label="Clear price filter"
                >
                  UGX {minPrice || "0"}–{maxPrice || "Any"}
                  <X className="w-3 h-3" />
                </button>
              )}
              {minQty !== "0" && (
                <button
                  type="button"
                  onClick={() => setMinQty("0")}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6F5EC] text-[#063B22] text-xs font-bold"
                  aria-label="Clear quantity filter"
                >
                  {Number(minQty).toLocaleString()}+ units
                  <X className="w-3 h-3" />
                </button>
              )}
              {harvestWindow !== "any" && (
                <button
                  type="button"
                  onClick={() => setHarvestWindow("any")}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6F5EC] text-[#063B22] text-xs font-bold"
                  aria-label="Clear harvest date filter"
                >
                  Last {harvestWindow} days
                  <X className="w-3 h-3" />
                </button>
              )}
              {methodFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setMethodFilter("all")}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6F5EC] text-[#063B22] text-xs font-bold"
                  aria-label="Clear farming method filter"
                >
                  {methodFilter}
                  <X className="w-3 h-3" />
                </button>
              )}
              {formFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setFormFilter("all")}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6F5EC] text-[#063B22] text-xs font-bold"
                  aria-label="Clear produce form filter"
                >
                  {formFilter}
                  <X className="w-3 h-3" />
                </button>
              )}
              {supplierFilter !== "All suppliers" && (
                <button
                  type="button"
                  onClick={() => setSupplierFilter("All suppliers")}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6F5EC] text-[#063B22] text-xs font-bold"
                  aria-label="Clear supplier filter"
                >
                  {supplierFilter}
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={clearFilters}
                className="shrink-0 px-3 py-1.5 rounded-full border border-[#D4E2D9] bg-white text-[#375245] text-xs font-bold hover:bg-[#F3F7F4]"
              >
                Clear all
              </button>
            </div>
          )}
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
                  type="button"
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
                  type="button"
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
                  const isSaved = savedIds.includes(product.id)
                  return (
                    <div
                      key={product.id}
                      className="bg-white rounded-2xl overflow-hidden border border-[#E2EBE5] shadow-sm hover:shadow-md transition-all flex flex-col group"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#F3F7F4]">
                        <Image
                          src={parseImage(product)}
                          alt={product.title}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[#063B22] text-[10px] font-bold shadow-xs">
                          {catMeta.emoji} {catMeta.shortName}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSaved(product.id)}
                          aria-label={isSaved ? `Remove ${product.title} from saved items` : `Save ${product.title}`}
                          aria-pressed={isSaved}
                          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-[#063B22] flex items-center justify-center shadow hover:scale-105 transition-transform"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              isSaved ? "text-red-500 fill-red-500" : "text-[#5A7265]"
                            }`}
                          />
                        </button>
                        {product.product_form && (
                          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#063B22]/85 text-white text-[10px] font-semibold">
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
                          type="button"
                          onClick={() => {
                            setSelectedProduct(product)
                            setOrderQty(String(product.min_order_quantity ?? 10))
                            setOrderPlacedId(null)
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
          role="dialog"
          aria-modal="true"
          aria-label="Marketplace filters"
        >
          <div
            className="w-full max-w-xs h-full bg-white p-5 overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-lg text-[#5A7265] hover:bg-[#F3F7F4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filtersPanel}
            <button
              type="button"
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
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProduct.title} details`}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto shadow-2xl border border-[#DCE8DF]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-[#F2F6F3]">
              <Image
                src={parseImage(selectedProduct)}
                alt={selectedProduct.title}
                fill
                unoptimized
                sizes="(max-width: 512px) 100vw, 512px"
                className="object-cover"
              />
              <button
                type="button"
                aria-label="Close product details"
                onClick={() => setSelectedProduct(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 text-[#063B22] flex items-center justify-center shadow"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {orderPlacedId ? (
                <div className="text-center py-6 space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-[#118A44] mx-auto" />
                  <h3 className="text-xl font-extrabold text-[#063B22]">
                    Order {orderPlacedId} Placed!
                  </h3>
                  <p className="text-sm text-[#4A6557]">
                    Your request for{" "}
                    <strong>
                      {orderQty} {selectedProduct.unit}
                    </strong>{" "}
                    of {selectedProduct.title} is now live in Orders.
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <Link
                      href="/dashboard/orders"
                      className="px-5 py-2.5 rounded-xl bg-[#0E7A3D] text-white text-sm font-semibold"
                    >
                      Track Order
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(null)}
                      className="px-5 py-2.5 rounded-xl border border-[#D4E2D9] text-[#063B22] text-sm font-semibold"
                    >
                      Keep Browsing
                    </button>
                  </div>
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F3F7F4] text-xs">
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

                  <div className="flex flex-col sm:flex-row sm:items-end gap-3 pt-1">
                    <div className="w-full sm:w-32">
                      <label htmlFor="modal-order-qty" className="block text-xs font-semibold text-[#375245] mb-1">
                        Quantity ({selectedProduct.unit})
                      </label>
                      <input
                        id="modal-order-qty"
                        type="number"
                        min={1}
                        max={selectedProduct.available_quantity}
                        value={orderQty}
                        onChange={(e) => setOrderQty(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={submittingOrder}
                      onClick={handleRequestOrder}
                      className="flex-1 h-10 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors"
                    >
                      {submittingOrder
                        ? "Sending..."
                        : `Request Order • UGX ${(Math.max(1, Number(orderQty) || 1) * selectedProduct.price_per_unit).toLocaleString()}`}
                    </button>
                  </div>
                  <Link
                    href={`/marketplace/${selectedProduct.id}`}
                    className="block w-full text-center py-2 text-xs font-bold text-[#118A44] hover:underline"
                  >
                    Open Full Product Details Page →
                  </Link>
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
