"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Heart,
  MapPin,
  MessageSquare,
  Package,
  ShieldCheck,
  ShoppingCart,
  Star,
  User,
  ExternalLink,
  X,
} from "lucide-react"
import { BrandLogo } from "@/components/ui/BrandLogo"
import { ThemeToggle } from "@/components/ui/ThemeToggle"
import { getCategoryMeta, getCropImage } from "@/lib/mock-data"
import { computeProofHash } from "@/lib/proof-hash"
import { useAppData } from "@/contexts/AppDataContext"
import { useAuth } from "@/contexts/AuthContext"
import { useCart } from "@/contexts/CartContext"
import type { ProduceListing } from "@/types"

function parseImages(product: ProduceListing): string[] {
  try {
    const arr = product.images ? JSON.parse(product.images) : []
    if (Array.isArray(arr) && arr.length > 0) return arr
  } catch {
    // fallback below
  }
  return [getCropImage(product.title)]
}

function ProductDetailsContent() {
  const params = useParams<{ id: string }>()
  const idNum = Number(params?.id)
  const { user, isAuthenticated } = useAuth()
  const { products, savedIds, toggleSaved, placeOrder } = useAppData()
  const { addToCart } = useCart()

  const product = useMemo(
    () => products.find((p) => p.id === idNum) || null,
    [products, idNum]
  )

  const [orderQty, setOrderQty] = useState(() =>
    product?.min_order_quantity ? String(product.min_order_quantity) : "20"
  )
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)
  const [proofHash, setProofHash] = useState("")
  const [selectedImgIdx, setSelectedImgIdx] = useState(0)
  const [prevProductId, setPrevProductId] = useState(product?.id)
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const [enquiryText, setEnquiryText] = useState("")
  const [enquirySending, setEnquirySending] = useState(false)
  const [enquirySent, setEnquirySent] = useState(false)

  // Reset per-product UI state when navigating between listings
  if (product?.id !== prevProductId) {
    setPrevProductId(product?.id)
    setOrderQty(product?.min_order_quantity ? String(product.min_order_quantity) : "20")
    setSelectedImgIdx(0)
    setOrderPlacedId(null)
    setAddedToCart(false)
  }

  useEffect(() => {
    if (!product?.is_method_verified) {
      queueMicrotask(() => setProofHash(""))
      return
    }
    computeProofHash({
      listing_id: product.id,
      title: product.title,
      farmer: product.farmer_name,
      district: product.district,
      harvest_date: product.harvest_date,
      farming_method: product.farming_method,
      verified: true,
    })
      .then(setProofHash)
      .catch(() => setProofHash(""))
  }, [product])

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F2F6F3] flex flex-col">
        <header className="bg-white border-b border-[#E2EBE5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between">
            <Link href="/">
              <BrandLogo variant="dark" size="sm" />
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <Package className="w-12 h-12 text-[#8FB09E]" />
          <h1 className="text-2xl font-extrabold text-[#063B22]">Listing not found</h1>
          <p className="text-sm text-[#5A7265] max-w-sm">
            This produce listing may have been sold out or removed from the marketplace.
          </p>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0E7A3D] text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Marketplace
          </Link>
        </main>
      </div>
    )
  }

  const images = parseImages(product)
  const mainImage = images[selectedImgIdx] || images[0]
  const catMeta = getCategoryMeta(product.category)
  const isSaved = savedIds.includes(product.id)
  const qtyNum = Math.max(1, Number(orderQty) || 1)
  const estimatedTotal = qtyNum * product.price_per_unit

  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .concat(products.filter((p) => p.id !== product.id && p.category !== product.category))
    .slice(0, 4)

  const handleOrder = async () => {
    if (submitting) return
    setSubmitting(true)
    try {
      const created = await placeOrder({
        product,
        quantity: qtyNum,
        buyerName: user ? `${user.first_name} ${user.last_name}` : "Mary Wanyama",
      })
      setOrderPlacedId(created.id)
    } finally {
      setSubmitting(false)
    }
  }

  const handleAddToCart = () => {
    addToCart(product, qtyNum)
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2500)
  }

  const handleSendEnquiry = async () => {
    if (!enquiryText.trim() || enquirySending) return
    setEnquirySending(true)
    try {
      // In a real app, this would call a messages API
      // For now, we'll simulate and redirect to messages
      setTimeout(() => {
        setEnquirySent(true)
        setEnquiryText("")
        setTimeout(() => {
          setEnquiryOpen(false)
          setEnquirySent(false)
        }, 2000)
      }, 500)
    } finally {
      setEnquirySending(false)
    }
  }

  const dashboardHref =
    user?.role === "buyer"
      ? "/dashboard/buyer"
      : user?.role === "ngo"
      ? "/dashboard/ngo"
      : user?.role === "admin"
      ? "/dashboard/admin"
      : "/dashboard"

  return (
    <div className="min-h-screen bg-[#F2F6F3] flex flex-col pb-24 md:pb-8">
      {/* Header */}
      <header className="bg-white border-b border-[#E2EBE5] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="shrink-0">
              <BrandLogo variant="dark" size="sm" />
            </Link>
            <Link
              href="/marketplace"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#118A44] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Marketplace
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href={isAuthenticated ? dashboardHref : "/login"}
              className="px-4 py-2 rounded-xl bg-[#0E7A3D] text-white text-xs font-semibold hover:bg-[#0B6231]"
            >
              {isAuthenticated ? "Dashboard" : "Sign In"}
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#5A7265]">
          <Link href="/marketplace" className="hover:text-[#118A44] font-medium">
            Marketplace
          </Link>
          <span>/</span>
          <Link href={`/marketplace?category=${catMeta.id}`} className="hover:text-[#118A44] font-medium">
            {catMeta.emoji} {catMeta.name}
          </Link>
          <span>/</span>
          <span className="font-bold text-[#063B22]">{product.title}</span>
        </nav>

        {/* Main 2-column detail grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Gallery & Details */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm overflow-hidden">
              <div className="relative aspect-[4/3] bg-[#F3F7F4]">
                <Image src={mainImage} alt={product.title} fill unoptimized sizes="(max-width: 1024px) 100vw, 58vw" className="object-cover" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#063B22] text-xs font-bold shadow-xs">
                  {catMeta.emoji} {catMeta.shortName}
                </span>
                {product.product_form && (
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#063B22]/90 text-white text-xs font-semibold">
                    {product.product_form}
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="p-3 flex gap-2 overflow-x-auto border-t border-[#EEF4F0]">
                  {images.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setSelectedImgIdx(i)}
                      aria-label={`View photo ${i + 1}`}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 ${
                        selectedImgIdx === i ? "border-[#118A44]" : "border-transparent"
                      }`}
                    >
                      <Image src={img} alt="" fill unoptimized sizes="64px" className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#063B22]">About This Harvest</h2>
              <p className="text-sm text-[#3D594B] leading-relaxed">
                {product.description || `Fresh Grade ${product.quality_grade || "A"} ${product.title} sourced directly from ${product.district}.`}
              </p>

              <div className="p-4 rounded-xl bg-[#F3F7F4] border border-[#DCE8DF] text-xs text-[#375245] space-y-1">
                <p className="font-bold text-[#063B22]">Target Market Segment</p>
                <p>{catMeta.marketSegment}</p>
                <p className="text-[#118A44] font-semibold pt-1">
                  Eastern Uganda Hubs: {catMeta.easternHubs.join(" • ")}
                </p>
              </div>

              {proofHash && (
                <div className="p-4 rounded-xl bg-[#E6F5EC] border border-[#B2E2C5] space-y-1.5">
                  <p className="text-xs font-bold text-[#063B22] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#118A44]" />
                    Verified Batch Proof Digest (SHA-256 / Solana Memo Ready)
                  </p>
                  <p className="text-[11px] font-mono text-[#375245] break-all">
                    {proofHash}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Order Panel & Supplier */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-[88px]">
            <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-xs font-bold">
                    Grade {product.quality_grade || "A"}
                  </span>
                  {product.is_method_verified && product.farming_method && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-xs font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Verified {product.farming_method}
                    </span>
                  )}
                  {product.is_negotiable && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                      Negotiable
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
                  {product.title}
                </h1>

                <div className="flex items-center gap-3 mt-2 text-xs text-[#5A7265]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#375245]">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    {product.rating ?? 4.7} ({product.reviews_count ?? 12} reviews)
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#118A44]" />
                    {product.district}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F7FAF8] border border-[#E4EEE8] flex items-baseline justify-between">
                <div>
                  <p className="text-3xl font-extrabold text-[#118A44]">
                    UGX {product.price_per_unit.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#5A7265]">per {product.unit}</p>
                </div>
                <div className="text-right text-xs text-[#5A7265]">
                  <p className="font-bold text-[#063B22]">
                    {product.available_quantity.toLocaleString()} {product.unit}
                  </p>
                  <p>available</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F3F7F4]">
                  <p className="text-[#5A7265] flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#118A44]" />
                    Harvest Date
                  </p>
                  <p className="font-bold text-[#063B22] mt-1">
                    {product.harvest_date || "Recent harvest"}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#F3F7F4]">
                  <p className="text-[#5A7265]">Min. Order</p>
                  <p className="font-bold text-[#063B22] mt-1">
                    {product.min_order_quantity ?? 10} {product.unit}
                  </p>
                </div>
              </div>

              {orderPlacedId ? (
                <div className="p-4 rounded-xl bg-[#E6F5EC] border border-[#B2E2C5] text-center space-y-2.5">
                  <CheckCircle2 className="w-9 h-9 text-[#118A44] mx-auto" />
                  <p className="font-extrabold text-[#063B22]">Order {orderPlacedId} Placed!</p>
                  <p className="text-xs text-[#375245]">
                    {qtyNum} {product.unit} of {product.title} — UGX {estimatedTotal.toLocaleString()}
                  </p>
                  <Link
                    href="/dashboard/orders"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-[#0E7A3D] text-white text-xs font-semibold"
                  >
                    Track in Orders
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="detail-qty"
                      className="block text-xs font-bold text-[#063B22] mb-1.5"
                    >
                      Order Quantity ({product.unit})
                    </label>
                    <input
                      id="detail-qty"
                      type="number"
                      min={1}
                      max={product.available_quantity}
                      value={orderQty}
                      onChange={(e) => setOrderQty(e.target.value)}
                      className="w-full h-11 px-4 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                    />
                  </div>

                  {/* Primary: Add to Cart */}
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className={`w-full h-11 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center justify-center gap-2 ${
                      addedToCart
                        ? "bg-[#E6F5EC] text-[#118A44] border-2 border-[#118A44]"
                        : "bg-[#0E7A3D] hover:bg-[#0B6231] text-white"
                    }`}
                  >
                    {addedToCart ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Added to Cart!
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" />
                        Add to Cart · UGX {estimatedTotal.toLocaleString()}
                      </>
                    )}
                  </button>

                  {/* Secondary: direct single-product order */}
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleOrder}
                    className="w-full h-10 rounded-xl border border-[#0E7A3D] text-[#0E7A3D] hover:bg-[#F0FAF4] disabled:opacity-60 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {submitting ? "Sending Request..." : `Request Order · UGX ${estimatedTotal.toLocaleString()}`}
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleSaved(product.id)}
                      aria-pressed={isSaved}
                      className="h-10 rounded-xl border border-[#D4E2D9] hover:bg-[#F3F7F4] text-xs font-bold text-[#063B22] inline-flex items-center justify-center gap-1.5"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isSaved ? "text-red-500 fill-red-500" : "text-[#5A7265]"
                        }`}
                      />
                      {isSaved ? "Saved" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEnquiryOpen(true)}
                      className="h-10 rounded-xl border border-[#D4E2D9] hover:bg-[#F3F7F4] text-xs font-bold text-[#063B22] inline-flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-4 h-4 text-[#118A44]" />
                      Enquire
                    </button>
                  </div>
                </div>
              )}

              {/* Enquiry Dialog */}
              {enquiryOpen && (
                <div className="p-4 rounded-xl bg-[#F7FAF8] border border-[#E4EEE8] space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-[#063B22]">Send Enquiry</h4>
                    <button
                      type="button"
                      onClick={() => setEnquiryOpen(false)}
                      className="p-1 rounded hover:bg-[#E4EEE8]"
                    >
                      <X className="w-4 h-4 text-[#5A7265]" />
                    </button>
                  </div>
                  {enquirySent ? (
                    <div className="text-center py-3 space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-[#118A44] mx-auto" />
                      <p className="text-sm font-bold text-[#063B22]">Enquiry Sent!</p>
                      <p className="text-xs text-[#5A7265]">The farmer will respond shortly.</p>
                    </div>
                  ) : (
                    <>
                      <textarea
                        rows={3}
                        placeholder="I'm interested in this produce. Is it still available? Can you deliver to..."
                        value={enquiryText}
                        onChange={(e) => setEnquiryText(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 resize-none"
                      />
                      <button
                        type="button"
                        onClick={handleSendEnquiry}
                        disabled={!enquiryText.trim() || enquirySending}
                        className="w-full py-2 rounded-lg bg-[#0E7A3D] hover:bg-[#0B6231] disabled:opacity-60 text-white text-xs font-bold"
                      >
                        {enquirySending ? "Sending..." : "Send Enquiry"}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Supplier Card */}
            <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-[#063B22] text-white font-bold flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-[#063B22] truncate">
                  {product.farmer_name || "Verified Farmer"}
                </p>
                <p className="text-xs text-[#5A7265] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#118A44]" />
                  {product.district}, Eastern Uganda
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-[10px] font-bold shrink-0">
                Verified
              </span>
            </div>
          </div>
        </div>

        {/* Related Produce Strip */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#063B22]">
              Related Produce from Eastern Uganda
            </h2>
            <Link href="/marketplace" className="text-xs font-semibold text-[#118A44] hover:underline">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/marketplace/${item.id}`}
                className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm overflow-hidden hover:border-[#118A44] transition-all group"
              >
                <div className="aspect-[4/3] bg-[#F3F7F4] overflow-hidden">
                  <Image
                    src={parseImages(item)[0]}
                    alt={item.title}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-3.5">
                  <p className="font-bold text-sm text-[#063B22] truncate">{item.title}</p>
                  <p className="text-sm font-extrabold text-[#118A44] mt-0.5">
                    UGX {item.price_per_unit.toLocaleString()}/{item.unit}
                  </p>
                  <p className="text-xs text-[#5A7265] mt-0.5">{item.district}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* Sticky Mobile Checkout Bar */}
      {!orderPlacedId && (
        <div className="fixed bottom-0 inset-x-0 md:hidden bg-white border-t border-[#E2EBE5] px-4 py-3 flex items-center justify-between gap-3 z-40 shadow-lg">
          <div className="min-w-0">
            <p className="text-[11px] text-[#5A7265] truncate">
              {qtyNum} {product.unit} × UGX {product.price_per_unit.toLocaleString()}
            </p>
            <p className="text-base font-extrabold text-[#063B22]">
              UGX {estimatedTotal.toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 ${
              addedToCart
                ? "bg-[#E6F5EC] text-[#118A44] border border-[#118A44]"
                : "bg-[#0E7A3D] text-white"
            }`}
          >
            {addedToCart ? (
              <><CheckCircle2 className="w-4 h-4" /> Added!</>
            ) : (
              <><ShoppingCart className="w-4 h-4" /> Add to Cart</>
            )}
          </button>
        </div>
      )}
    </div>
  )
}

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F2F6F3] flex items-center justify-center text-sm font-medium text-[#4A6557]">
          Loading product details...
        </div>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  )
}
