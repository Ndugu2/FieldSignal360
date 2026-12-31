"use client"

import { Suspense, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Smartphone,
  Trash2,
  Truck,
} from "lucide-react"
import { BrandLogo } from "@/components/ui/BrandLogo"
import { useCart } from "@/contexts/CartContext"
import { useAuth } from "@/contexts/AuthContext"
import { getCropImage } from "@/lib/mock-data"

const DISTRICTS = [
  "Mbale", "Jinja", "Iganga", "Bugiri", "Tororo", "Busia",
  "Soroti", "Kapchorwa", "Sironko", "Bududa", "Kampala", "Other",
]

const PAYMENT_METHODS = [
  { id: "mtn_momo", label: "MTN Mobile Money", icon: Smartphone, hint: "Instant settlement" },
  { id: "airtel_money", label: "Airtel Money", icon: Phone, hint: "Instant settlement" },
  { id: "bank_transfer", label: "Bank Transfer", hint: "1-2 business days" },
  { id: "cash_on_delivery", label: "Cash on Delivery", icon: Truck, hint: "Pay on receipt" },
]

function getItemImage(product: { images?: string; title: string }): string {
  try {
    const arr = product.images ? JSON.parse(product.images) : []
    if (Array.isArray(arr) && arr[0]) return arr[0]
  } catch {
    // fallback
  }
  return getCropImage(product.title)
}

type Step = "cart" | "details" | "payment" | "confirm"

function CheckoutContent() {
  const { user, token, isAuthenticated } = useAuth()
  const { items, totalAmount, updateQuantity, removeFromCart, clearCart } = useCart()

  const [step, setStep] = useState<Step>("cart")
  const [district, setDistrict] = useState(
    user?.role === "buyer" ? "Kampala" : ""
  )
  const [address, setAddress] = useState("")
  const [contactName, setContactName] = useState(
    user ? `${user.first_name} ${user.last_name}` : ""
  )
  const [contactPhone, setContactPhone] = useState(user?.phone || "")
  const [paymentMethod, setPaymentMethod] = useState("mtn_momo")
  const [momoNumber, setMomoNumber] = useState("")
  const [notes, setNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [placedOrderIds, setPlacedOrderIds] = useState<string[]>([])
  const [error, setError] = useState("")

  const deliveryFee = district === "Kampala" ? 15000 : items.length > 0 ? 8000 : 0
  const grandTotal = totalAmount + deliveryFee

  if (items.length === 0 && step !== "confirm") {
    return (
      <div className="min-h-screen bg-[#F2F6F3] flex flex-col">
        <header className="bg-white border-b border-[#E2EBE5]">
          <div className="max-w-3xl mx-auto px-4 h-[68px] flex items-center justify-between">
            <Link href="/marketplace">
              <BrandLogo variant="dark" size="sm" />
            </Link>
          </div>
        </header>
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <Package className="w-12 h-12 text-[#8FB09E]" />
          <h1 className="text-2xl font-extrabold text-[#063B22]">Your cart is empty</h1>
          <p className="text-sm text-[#5A7265]">Add produce from the marketplace before checking out.</p>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0E7A3D] text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Marketplace
          </Link>
        </main>
      </div>
    )
  }

  const handlePlaceOrder = async () => {
    if (submitting || !isAuthenticated || !token) {
      setError("Sign in to place an order.")
      return
    }
    setError("")
    setSubmitting(true)
    const shippingAddress = `${contactName}, ${address || district}, ${district}, Uganda`
    try {
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            produce_listing_id: item.product.id,
            quantity: item.quantity,
            unit: item.product.unit,
          })),
          total_amount: grandTotal,
          delivery_fee: deliveryFee,
          shipping_address: shippingAddress,
          notes,
        }),
      })
      const orderJson = await orderRes.json()
      if (!orderRes.ok || !orderJson?.success || !orderJson.data?.id) {
        throw new Error(orderJson?.error || "Order creation failed")
      }

      const paymentRes = await fetch("/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          order_id: orderJson.data.id,
          amount: grandTotal,
          payment_method: paymentMethod,
          phone: momoNumber.trim() || undefined,
        }),
      })
      const paymentJson = await paymentRes.json()
      if (!paymentRes.ok || !paymentJson?.success) {
        throw new Error(paymentJson?.error || "Payment initiation failed")
      }

      setPlacedOrderIds([orderJson.data.order_number])
      clearCart()
      setStep("confirm")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong placing your order.")
    } finally {
      setSubmitting(false)
    }
  }

  // ── Step indicators ──────────────────────────────────────────────────────
  const steps: { key: Step; label: string }[] = [
    { key: "cart", label: "Review" },
    { key: "details", label: "Delivery" },
    { key: "payment", label: "Payment" },
  ]
  const stepIdx = steps.findIndex((s) => s.key === step)

  return (
    <div className="min-h-screen bg-[#F2F6F3] flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-[#E2EBE5] sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
          <Link href="/marketplace" className="shrink-0">
            <BrandLogo variant="dark" size="sm" />
          </Link>
          {step !== "confirm" && (
            <nav className="flex items-center gap-1 sm:gap-3" aria-label="Checkout steps">
              {steps.map((s, i) => (
                <div key={s.key} className="flex items-center gap-1 sm:gap-2">
                  <button
                    type="button"
                    disabled={i > stepIdx}
                    onClick={() => i < stepIdx && setStep(s.key)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                      i === stepIdx
                        ? "bg-[#0E7A3D] text-white"
                        : i < stepIdx
                        ? "bg-[#E6F5EC] text-[#118A44] cursor-pointer hover:bg-[#D0ECDA]"
                        : "bg-[#F3F7F4] text-[#9BB5A5] cursor-not-allowed"
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center text-[10px] font-bold leading-none
                      border-current shrink-0">
                      {i < stepIdx ? "✓" : i + 1}
                    </span>
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                  {i < steps.length - 1 && (
                    <span className="text-[#C7DAD0] text-xs">›</span>
                  )}
                </div>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">

        {/* ── STEP 1: Review Cart ─────────────────────────────────────────── */}
        {step === "cart" && (
          <>
            <div className="flex items-center gap-3">
              <Link
                href="/marketplace"
                className="p-2 rounded-xl border border-[#D4E2D9] hover:bg-[#F3F7F4] text-[#375245]"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <h1 className="text-2xl font-extrabold text-[#063B22]">Review Order</h1>
                <p className="text-sm text-[#5A7265]">{items.length} produce {items.length === 1 ? "listing" : "listings"} from Eastern Uganda</p>
              </div>
            </div>

            <div className="space-y-3">
              {items.map((item) => {
                const img = getItemImage(item.product)
                const lineTotal = item.quantity * item.product.price_per_unit
                return (
                  <div
                    key={item.product.id}
                    className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-4 flex gap-4"
                  >
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#F3F7F4]">
                      <Image
                        src={img}
                        alt={item.product.title}
                        fill
                        unoptimized
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-[#063B22]">{item.product.title}</p>
                          <p className="text-xs text-[#5A7265] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-[#118A44]" />
                            {item.product.district}
                            {item.product.farmer_name && ` · ${item.product.farmer_name}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-1.5 rounded-lg text-[#9BB5A5] hover:text-red-500 hover:bg-red-50 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-1 border border-[#D4E2D9] rounded-lg overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#F3F7F4] text-[#375245]"
                          >
                            –
                          </button>
                          <span className="w-10 text-center text-sm font-bold text-[#063B22]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            disabled={item.quantity >= item.product.available_quantity}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#F3F7F4] text-[#375245] disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-[#5A7265]">
                            {item.quantity} {item.product.unit} × UGX {item.product.price_per_unit.toLocaleString()}
                          </p>
                          <p className="font-extrabold text-[#063B22]">
                            UGX {lineTotal.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <OrderSummaryBox
              subtotal={totalAmount}
              deliveryFee={deliveryFee}
              grandTotal={grandTotal}
              district={district}
            />

            <button
              type="button"
              onClick={() => setStep("details")}
              className="w-full py-3.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white font-bold text-sm shadow-sm"
            >
              Continue to Delivery Details →
            </button>
          </>
        )}

        {/* ── STEP 2: Delivery Details ────────────────────────────────────── */}
        {step === "details" && (
          <>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep("cart")}
                className="p-2 rounded-xl border border-[#D4E2D9] hover:bg-[#F3F7F4] text-[#375245]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h1 className="text-2xl font-extrabold text-[#063B22]">Delivery Details</h1>
                <p className="text-sm text-[#5A7265]">Where should we deliver your produce?</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Contact Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full name"
                    className="w-full h-11 px-4 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+256 7XX XXX XXX"
                    className="w-full h-11 px-4 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                  Delivery District <span className="text-red-500">*</span>
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                >
                  <option value="">Select district</option>
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                  Street / Village Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Nabukalu Trading Centre, Iganga Road"
                  className="w-full h-11 px-4 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                  Order Notes (optional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery instructions, moisture specifications, packaging preference..."
                  className="w-full px-4 py-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 resize-none"
                />
              </div>

              {district && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-[#E6F5EC] border border-[#B2E2C5] text-xs text-[#375245]">
                  <Truck className="w-4 h-4 text-[#118A44] shrink-0" />
                  <span>
                    Delivery to <strong>{district}</strong>:{" "}
                    <strong>UGX {deliveryFee.toLocaleString()}</strong>
                    {district === "Kampala" ? " (long-haul)" : " (regional)"}
                  </span>
                </div>
              )}
            </div>

            <OrderSummaryBox
              subtotal={totalAmount}
              deliveryFee={deliveryFee}
              grandTotal={grandTotal}
              district={district}
            />

            <button
              type="button"
              disabled={!contactName.trim() || !contactPhone.trim() || !district}
              onClick={() => setStep("payment")}
              className="w-full py-3.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] disabled:opacity-50 text-white font-bold text-sm shadow-sm"
            >
              Continue to Payment →
            </button>
          </>
        )}

        {/* ── STEP 3: Payment ──────────────────────────────────────────────── */}
        {step === "payment" && (
          <>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep("details")}
                className="p-2 rounded-xl border border-[#D4E2D9] hover:bg-[#F3F7F4] text-[#375245]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h1 className="text-2xl font-extrabold text-[#063B22]">Payment Method</h1>
                <p className="text-sm text-[#5A7265]">Choose how you want to pay</p>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  <Link href="/login" className="font-bold underline">Sign in</Link> to track your orders and get payment receipts in your dashboard.
                </span>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 space-y-3">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon
                const selected = paymentMethod === method.id
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                      selected
                        ? "border-[#118A44] bg-[#F0FAF4]"
                        : "border-[#E2EBE5] hover:border-[#C0D8C8]"
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      selected ? "bg-[#0E7A3D] text-white" : "bg-[#F3F7F4] text-[#5A7265]"
                    }`}>
                      {Icon ? <Icon className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-bold text-sm ${selected ? "text-[#063B22]" : "text-[#375245]"}`}>
                        {method.label}
                      </p>
                      <p className="text-xs text-[#7A9589]">{method.hint}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center ${
                      selected ? "border-[#118A44] bg-[#118A44]" : "border-[#C7DAD0]"
                    }`}>
                      {selected && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </button>
                )
              })}
            </div>

            {(paymentMethod === "mtn_momo" || paymentMethod === "airtel_money") && (
              <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5">
                <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                  {paymentMethod === "mtn_momo" ? "MTN MoMo" : "Airtel Money"} Number
                  <span className="text-red-500 ml-0.5">*</span>
                </label>
                <input
                  type="tel"
                  value={momoNumber}
                  onChange={(e) => setMomoNumber(e.target.value)}
                  placeholder="+256 7XX XXX XXX"
                  className="w-full h-11 px-4 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
                />
                <p className="text-xs text-[#7A9589] mt-2">
                  You will receive a payment prompt on this number after placing the order.
                </p>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 space-y-2.5">
              <h3 className="font-bold text-sm text-[#063B22]">Order Summary</h3>
              {items.map((item) => (
                <div key={item.product.id} className="flex items-center justify-between text-sm">
                  <span className="text-[#375245] truncate max-w-[70%]">
                    {item.product.title} × {item.quantity} {item.product.unit}
                  </span>
                  <span className="font-semibold text-[#063B22] shrink-0">
                    UGX {(item.quantity * item.product.price_per_unit).toLocaleString()}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between text-sm border-t border-[#EEF4F0] pt-2">
                <span className="text-[#5A7265]">Delivery ({district})</span>
                <span className="font-semibold text-[#063B22]">UGX {deliveryFee.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-extrabold text-[#063B22]">Total</span>
                <span className="text-xl font-extrabold text-[#118A44]">
                  UGX {grandTotal.toLocaleString()}
                </span>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={
                submitting ||
                !isAuthenticated ||
                ((paymentMethod === "mtn_momo" || paymentMethod === "airtel_money") &&
                  !momoNumber.trim())
              }
              onClick={handlePlaceOrder}
              className="w-full py-4 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] disabled:opacity-50 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  Placing Order...
                </>
              ) : (
                <>
                  Place Order · UGX {grandTotal.toLocaleString()}
                </>
              )}
            </button>

            <p className="text-center text-xs text-[#7A9589] flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Your order is protected by FieldSignal 360 Buyer Assurance
            </p>
          </>
        )}

        {/* ── STEP 4: Confirmation ─────────────────────────────────────────── */}
        {step === "confirm" && (
          <div className="flex flex-col items-center text-center space-y-6 py-10">
            <div className="w-20 h-20 rounded-full bg-[#E6F5EC] flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-[#118A44]" />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold text-[#063B22]">Order Placed!</h1>
              <p className="text-[#5A7265] text-sm max-w-sm mx-auto">
                Your produce request has been sent to the farmers. They will confirm and arrange delivery.
              </p>
            </div>

            <div className="w-full bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 text-left space-y-3">
              <h3 className="font-bold text-[#063B22] text-sm">
                {placedOrderIds.length === 1 ? "Order Reference" : "Order References"}
              </h3>
              {placedOrderIds.map((id) => (
                <div key={id} className="flex items-center justify-between p-3 rounded-xl bg-[#F3F7F4]">
                  <span className="font-mono text-sm font-bold text-[#063B22]">{id}</span>
                  <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700 font-semibold">
                    Pending
                  </span>
                </div>
              ))}
              <p className="text-xs text-[#7A9589]">
                Delivery to <strong>{district}</strong> · {contactName} · {contactPhone}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
              {isAuthenticated ? (
                <Link
                  href="/dashboard/orders"
                  className="flex-1 text-center py-3 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white font-bold text-sm"
                >
                  Track Orders
                </Link>
              ) : (
                <Link
                  href="/signup"
                  className="flex-1 text-center py-3 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white font-bold text-sm"
                >
                  Create Account to Track
                </Link>
              )}
              <Link
                href="/marketplace"
                className="flex-1 text-center py-3 rounded-xl border border-[#D4E2D9] hover:bg-[#F3F7F4] text-sm font-semibold text-[#375245]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

function OrderSummaryBox({
  subtotal,
  deliveryFee,
  grandTotal,
  district,
}: {
  subtotal: number
  deliveryFee: number
  grandTotal: number
  district: string
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 space-y-2.5">
      <h3 className="font-bold text-sm text-[#063B22]">Price Summary</h3>
      <div className="flex justify-between text-sm text-[#375245]">
        <span>Subtotal</span>
        <span className="font-semibold">UGX {subtotal.toLocaleString()}</span>
      </div>
      <div className="flex justify-between text-sm text-[#375245]">
        <span>Delivery {district ? `(${district})` : ""}</span>
        <span className="font-semibold">
          {district ? `UGX ${deliveryFee.toLocaleString()}` : "Select district"}
        </span>
      </div>
      <div className="border-t border-[#EEF4F0] pt-2.5 flex justify-between items-center">
        <span className="font-extrabold text-[#063B22]">Total</span>
        <span className="text-xl font-extrabold text-[#118A44]">
          UGX {grandTotal.toLocaleString()}
        </span>
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F2F6F3] flex items-center justify-center text-sm font-medium text-[#4A6557]">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  )
}
