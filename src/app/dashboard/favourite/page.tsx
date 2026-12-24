"use client"

import { useState } from "react"
import Link from "next/link"
import { Heart, MapPin, Star, ShoppingCart, Trash2 } from "lucide-react"
import { MARKETPLACE_PRODUCTS, getCropImage } from "@/lib/mock-data"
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

export default function SavedItemsPage() {
  const [saved, setSaved] = useState<ProduceListing[]>(
    MARKETPLACE_PRODUCTS.slice(0, 4)
  )
  const [orderedId, setOrderedId] = useState<number | null>(null)

  const removeItem = (id: number) => {
    setSaved((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            Saved Items
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            Quickly reorder trusted harvests from your favorite Ugandan suppliers.
          </p>
        </div>

        <Link
          href="/marketplace"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm self-start sm:self-auto"
        >
          Browse Marketplace
        </Link>
      </div>

      {saved.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2EBE5] p-12 text-center space-y-3">
          <Heart className="w-10 h-10 text-[#9AB3A4] mx-auto" />
          <p className="font-bold text-[#063B22]">No saved items yet</p>
          <p className="text-sm text-[#5A7265]">
            Explore fresh produce in the marketplace to bookmark your favorite listings.
          </p>
          <Link
            href="/marketplace"
            className="inline-block mt-2 px-6 py-2.5 rounded-xl bg-[#0E7A3D] text-white text-sm font-semibold"
          >
            Go to Marketplace
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {saved.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm overflow-hidden flex flex-col group"
            >
              <div className="relative aspect-[4/3] bg-[#F3F7F4] overflow-hidden">
                <img
                  src={parseImage(product)}
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <button
                  onClick={() => removeItem(product.id)}
                  title="Remove from saved"
                  className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-red-500 hover:bg-red-50 flex items-center justify-center shadow"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-bold text-[#063B22]">{product.title}</h3>
                <p className="text-sm font-extrabold text-[#118A44] mt-0.5">
                  UGX {product.price_per_unit.toLocaleString()}/{product.unit}
                </p>
                <p className="text-xs text-[#5A7265] mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#118A44]" />
                  {product.district} • {product.farmer_name}
                </p>
                <div className="flex items-center gap-1 mt-2 text-xs text-[#375245] font-medium">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span>{product.rating ?? 4.7}</span>
                  <span className="text-[#7A9083]">({product.reviews_count ?? 12})</span>
                </div>
                <button
                  onClick={() => setOrderedId(product.id)}
                  className="mt-4 w-full py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  {orderedId === product.id ? "Added to Order Request ✓" : "Reorder Now"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
