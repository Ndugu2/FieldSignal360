"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, MapPin, Package } from "lucide-react"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import { useAppData } from "@/contexts/AppDataContext"
import { CROP_CATEGORIES_META, getCategoryMeta, getCropImage } from "@/lib/mock-data"
import type { ProduceListing } from "@/types"

function parseImage(product: ProduceListing): string {
  try {
    const parsed = product.images ? JSON.parse(product.images) : []
    if (Array.isArray(parsed) && parsed[0]) return parsed[0]
  } catch {
    // fallback
  }
  return getCropImage(product.title)
}

export default function CategoryScreen({ category }: { category: string }) {
  const { products } = useAppData()
  const meta =
    CROP_CATEGORIES_META.find((item) => item.id === category) ||
    getCategoryMeta(category)
  const listings = products.filter((product) => product.category === meta.name)

  return (
    <div className="min-h-screen bg-[#F2F6F3] flex flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="bg-gradient-to-br from-[#F4FAF6] via-white to-[#EAF6EE] py-14 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#118A44]">
              <ArrowLeft className="w-4 h-4" /> Home
            </Link>
            <div className="grid lg:grid-cols-12 gap-8 items-center mt-8">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-xs font-bold">
                  {meta.emoji} {meta.priority}
                </span>
                <h1 className="text-4xl sm:text-5xl font-extrabold text-[#063B22] mt-5">{meta.name}</h1>
                <p className="text-lg text-[#4A6557] mt-4 max-w-2xl">{meta.marketSegment}</p>
                <p className="text-sm text-[#5A7265] mt-4">
                  Crops: {meta.crops.join(", ")}
                </p>
                <Link href={`/marketplace?category=${encodeURIComponent(meta.name)}`} className="inline-flex items-center gap-2 mt-7 px-6 py-3 rounded-xl bg-[#0E7A3D] text-white font-bold">
                  Browse {meta.shortName} Listings <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="lg:col-span-5 relative aspect-[4/3] rounded-[28px] overflow-hidden shadow-xl">
                <Image src={meta.image} alt={meta.name} fill unoptimized sizes="(max-width: 1024px) 100vw, 42vw" className="object-cover" />
              </div>
            </div>
          </div>
        </section>

        <section className="py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="text-2xl font-extrabold text-[#063B22]">Available produce</h2>
                <p className="text-sm text-[#5A7265] mt-1">Current listings in this category.</p>
              </div>
              <span className="text-sm font-bold text-[#118A44]">{listings.length} listings</span>
            </div>
            {listings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E2EBE5] p-10 text-center">
                <Package className="w-10 h-10 text-[#9AB3A4] mx-auto" />
                <p className="font-bold text-[#063B22] mt-3">No live listings in this category yet.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {listings.slice(0, 6).map((product) => (
                  <Link key={product.id} href={`/marketplace?category=${encodeURIComponent(meta.name)}`} className="bg-white rounded-2xl border border-[#E2EBE5] overflow-hidden hover:border-[#118A44] transition-colors group">
                    <div className="relative aspect-[4/3]">
                      <Image src={parseImage(product)} alt={product.title} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <div className="p-4">
                      <h3 className="font-extrabold text-[#063B22]">{product.title}</h3>
                      <p className="text-sm font-bold text-[#118A44] mt-1">UGX {product.price_per_unit.toLocaleString()}/{product.unit}</p>
                      <p className="text-xs text-[#5A7265] mt-2 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {product.district}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
