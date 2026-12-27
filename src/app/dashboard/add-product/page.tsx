"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { CloudUpload, X, CheckCircle2, Tag, Loader2 } from "lucide-react"
import Image from "next/image"
import { useAuth } from "@/contexts/AuthContext"
import { useAppData } from "@/contexts/AppDataContext"
import {
  UGANDA_DISTRICTS,
  CROP_CATEGORIES_META,
  getCategoryMeta,
  getCropImage,
} from "@/lib/mock-data"

const UNIT_OPTIONS = ["kg", "bags", "crates", "bunches", "tonnes"]

export default function AddProducePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get("edit")
  const { token } = useAuth()
  const { addListing } = useAppData()
  const [isEditMode, setIsEditMode] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    category: CROP_CATEGORIES_META[0].name,
    cropName: CROP_CATEGORIES_META[0].crops[0],
    quantity: "100",
    unit: "kg",
    price: "1200",
    location: "Jinja",
    harvestDate: new Date().toISOString().split("T")[0],
    productForm: "Fresh",
    farmingMethod: "Organic",
    description: "",
  })
  const [images, setImages] = useState<string[]>([])

  const activeCategory = getCategoryMeta(formData.category)

  // Load existing listing for edit mode
  useEffect(() => {
    if (!editId || !token) return
    const fetchListing = async () => {
      setIsLoading(true)
      try {
        const res = await fetch(`/api/listings/${editId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data?.success && data.data) {
          const listing = data.data
          setIsEditMode(true)
          setFormData({
            category: listing.category || CROP_CATEGORIES_META[0].name,
            cropName: listing.title,
            quantity: String(listing.available_quantity),
            unit: listing.unit,
            price: String(listing.price_per_unit),
            location: listing.district || "Jinja",
            harvestDate: listing.harvest_date || new Date().toISOString().split("T")[0],
            productForm: listing.product_form || "Fresh",
            farmingMethod: listing.farming_method || "Conventional",
            description: listing.description || "",
          })
          try {
            const imgArr = listing.images ? JSON.parse(listing.images) : []
            if (Array.isArray(imgArr)) setImages(imgArr)
          } catch {
            setImages([])
          }
        }
      } catch {
        setError("Failed to load listing for editing")
      } finally {
        setIsLoading(false)
      }
    }
    fetchListing()
  }, [editId, token])

  const handleCategoryChange = (nextCategoryName: string) => {
    const meta = getCategoryMeta(nextCategoryName)
    setFormData((prev) => ({
      ...prev,
      category: meta.name,
      cropName: meta.crops[0] || "",
    }))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter((file) => file.type.startsWith("image/"))
    e.target.value = ""
    if (files.length === 0) return

    const remaining = Math.max(0, 5 - images.length)
    files.slice(0, remaining).forEach((file) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setImages((current) => [...current, reader.result as string].slice(0, 5))
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const previewImage =
    images.length > 0 ? images[0] : getCropImage(formData.cropName || activeCategory.name)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsSaving(true)

    try {
      const endpoint = isEditMode && editId ? `/api/listings/${editId}` : "/api/listings"
      const method = isEditMode && editId ? "PUT" : "POST"

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: formData.cropName,
          category: formData.category,
          available_quantity: Number(formData.quantity),
          unit: formData.unit,
          price_per_unit: Number(formData.price),
          location: formData.location,
          district: formData.location,
          harvest_date: formData.harvestDate || new Date().toISOString().split("T")[0],
          product_form: formData.productForm,
          farming_method: formData.farmingMethod,
          description:
            formData.description ||
            `Fresh Grade A ${formData.cropName} (${formData.category}) harvested in ${formData.location}.`,
          images: images.length > 0 ? images : [getCropImage(formData.cropName)],
        }),
      })

      const result = await response.json()
      if (!result.success) {
        throw new Error(result.error || "Failed to save listing")
      }

      if (result.data) {
        addListing(result.data)
      }

      setSuccess(true)
      setTimeout(() => {
        router.push(isEditMode ? "/dashboard/listings" : `/marketplace?category=${activeCategory.id}`)
      }, 1200)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save listing")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#118A44] animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            {isEditMode ? "Edit Produce Listing" : "List Your Produce"}
          </h1>
          <p className="text-sm text-[#5A7265] mt-1">
            {isEditMode
              ? "Update your produce listing details, pricing, and availability."
              : "Select one of the 6 agricultural categories so buyers and processors can discover your crop easily."}
          </p>
        </div>

        {error && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 px-4 py-3.5 rounded-xl bg-[#E6F5EC] border border-[#B2E2C5] text-[#063B22] text-sm font-medium flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#118A44]" />
            Listing published under <strong>{activeCategory.name}</strong>! Redirecting to the marketplace...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Segment Banner */}
          <div className="p-4 rounded-xl bg-[#F3F7F4] border border-[#DCE8DF] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <Tag className="w-4 h-4 text-[#118A44] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-[#063B22]">
                  {activeCategory.name}{" "}
                  <span
                    className={`ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      activeCategory.priority === "High priority"
                        ? "bg-[#E6F5EC] text-[#0E7A3D]"
                        : "bg-indigo-100 text-indigo-800"
                    }`}
                  >
                    {activeCategory.priority}
                  </span>
                </p>
                <p className="text-xs text-[#5A7265] mt-0.5">
                  Market segment: {activeCategory.marketSegment}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#118A44] shrink-0">
              {activeCategory.easternHubs.join(" • ")}
            </span>
          </div>

          {/* Top split: form fields + live preview image (Screen 5) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Agricultural Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    required
                    className="w-full h-11 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  >
                    {CROP_CATEGORIES_META.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name} ({cat.priority})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Crop Name <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.cropName}
                    onChange={(e) => setFormData({ ...formData, cropName: e.target.value })}
                    required
                    className="w-full h-11 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  >
                    {activeCategory.crops.map((crop) => (
                      <option key={crop} value={crop}>
                        {crop}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-4">
                  <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Quantity Available <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Unit <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    required
                    className="w-full h-11 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-5">
                  <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Price per Unit (UGX) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="100"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                  District / Location <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                  className="w-full h-11 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                >
                  {UGANDA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              {/* New Filter Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="produce-harvest-date" className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Harvest Date
                  </label>
                  <input
                    id="produce-harvest-date"
                    type="date"
                    value={formData.harvestDate}
                    onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
                    className="w-full h-11 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  />
                </div>

                <div>
                  <label htmlFor="produce-form" className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Form <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="produce-form"
                    value={formData.productForm}
                    onChange={(e) => setFormData({ ...formData, productForm: e.target.value })}
                    required
                    className="w-full h-11 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  >
                    <option value="Fresh">Fresh</option>
                    <option value="Dried">Dried</option>
                    <option value="Processed">Processed</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="produce-method" className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Farming Method <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="produce-method"
                    value={formData.farmingMethod}
                    onChange={(e) => setFormData({ ...formData, farmingMethod: e.target.value })}
                    required
                    className="w-full h-11 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  >
                    <option value="Organic">Organic</option>
                    <option value="Conventional">Conventional</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe variety, moisture level, packaging, harvest date..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] placeholder:text-[#7A9083] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                />
              </div>
            </div>

            {/* Right Preview Photo Card */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl overflow-hidden border border-[#DCE8DF] shadow-sm bg-[#F3F7F4]">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={previewImage}
                    alt={formData.cropName || "Produce preview"}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[#063B22] text-[10px] font-bold shadow">
                    {activeCategory.shortName}
                  </span>
                </div>
                <div className="p-3.5 bg-white">
                  <p className="text-sm font-extrabold text-[#063B22]">
                    {formData.cropName || "Selected Produce"}
                  </p>
                  <p className="text-xs font-bold text-[#118A44] mt-0.5">
                    UGX {Number(formData.price || 0).toLocaleString()}/{formData.unit}
                  </p>
                  <p className="text-[11px] text-[#5A7265] mt-0.5">
                    {formData.quantity || 0} {formData.unit} • {formData.location || "Uganda"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Upload Photos Dropzone */}
          <div>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#BFD4C6] hover:border-[#118A44] rounded-2xl bg-[#F7FAF8] hover:bg-[#EFF7F2] py-9 px-6 cursor-pointer transition-colors">
              <CloudUpload className="w-9 h-9 text-[#375245] mb-2" />
              <span className="text-sm font-bold text-[#063B22]">Upload Photos</span>
              <span className="text-xs text-[#6B8476] mt-0.5">
                Drag and drop or click to browse (max 5 photos)
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            {images.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-4">
                {images.map((img, i) => (
                  <div
                    key={i}
                    className="relative w-20 h-20 rounded-xl overflow-hidden border border-[#DCE8DF]"
                  >
                    <Image src={img} alt={`Upload ${i + 1}`} fill unoptimized sizes="80px" className="object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      aria-label={`Remove uploaded image ${i + 1}`}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3 pt-2 border-t border-[#E6EFE9]">
            <button
              type="button"
              onClick={() => router.back()}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-[#CFDCD4] text-sm font-semibold text-[#063B22] hover:bg-[#F3F7F4] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="w-full sm:w-auto px-7 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
            >
              {isSaving ? "Saving..." : isEditMode ? "Update Listing" : "Publish Listing"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
