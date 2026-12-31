"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef } from "react"
import {
  X,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  ArrowRight,
  PackageOpen,
} from "lucide-react"
import { useCart } from "@/contexts/CartContext"
import { getCropImage } from "@/lib/mock-data"

function getItemImage(product: { images?: string; title: string }): string {
  try {
    const arr = product.images ? JSON.parse(product.images) : []
    if (Array.isArray(arr) && arr[0]) return arr[0]
  } catch {
    // fallback
  }
  return getCropImage(product.title)
}

export function CartDrawer() {
  const { items, itemCount, totalAmount, removeFromCart, updateQuantity, closeCart, isOpen } = useCart()
  const drawerRef = useRef<HTMLDivElement>(null)

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [isOpen, closeCart])

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2EBE5] shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-[#118A44]" />
            <h2 className="text-lg font-extrabold text-[#063B22]">
              Cart
              {itemCount > 0 && (
                <span className="ml-2 text-sm font-semibold text-[#5A7265]">
                  ({itemCount} {itemCount === 1 ? "item" : "items"})
                </span>
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="p-2 rounded-lg text-[#5A7265] hover:bg-[#F3F7F4] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-12">
              <PackageOpen className="w-14 h-14 text-[#B8D4C2]" />
              <div>
                <p className="font-bold text-[#063B22] text-lg">Your cart is empty</p>
                <p className="text-sm text-[#5A7265] mt-1">
                  Browse the marketplace and add produce to get started.
                </p>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="mt-2 px-6 py-2.5 rounded-xl bg-[#0E7A3D] text-white text-sm font-semibold hover:bg-[#0B6231]"
              >
                Browse Marketplace
              </button>
            </div>
          ) : (
            items.map((item) => {
              const img = getItemImage(item.product)
              const lineTotal = item.quantity * item.product.price_per_unit
              return (
                <div
                  key={item.product.id}
                  className="flex gap-3.5 p-3.5 rounded-xl border border-[#E8F0EB] bg-[#FAFDFB] hover:border-[#C7E0D0] transition-colors"
                >
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#F3F7F4]">
                    <Image
                      src={img}
                      alt={item.product.title}
                      fill
                      unoptimized
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#063B22] truncate">
                          {item.product.title}
                        </p>
                        <p className="text-xs text-[#5A7265]">
                          {item.product.district} · UGX {item.product.price_per_unit.toLocaleString()}/{item.product.unit}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id)}
                        aria-label={`Remove ${item.product.title} from cart`}
                        className="p-1 rounded-lg text-[#9BB5A5] hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 border border-[#D4E2D9] rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#F3F7F4] text-[#375245] transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center text-sm font-bold text-[#063B22]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          disabled={item.quantity >= item.product.available_quantity}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#F3F7F4] text-[#375245] transition-colors disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="font-extrabold text-sm text-[#063B22]">
                        UGX {lineTotal.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="shrink-0 border-t border-[#E2EBE5] px-5 py-4 space-y-3 bg-white">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5A7265] font-medium">Subtotal</span>
              <span className="text-xl font-extrabold text-[#063B22]">
                UGX {totalAmount.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-[#7A9589]">
              Delivery charges calculated at checkout based on district.
            </p>
            <Link
              href="/marketplace/checkout"
              onClick={closeCart}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white font-bold text-sm shadow-sm transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={closeCart}
              className="w-full py-2.5 rounded-xl border border-[#D4E2D9] hover:bg-[#F3F7F4] text-sm font-semibold text-[#375245] transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  )
}
