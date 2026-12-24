"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CloudUpload, X, CheckCircle2 } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { UGANDA_DISTRICTS, getCropImage } from "@/lib/mock-data"

const CROP_OPTIONS = [
  "Tomatoes",
  "Maize",
  "Beans",
  "Cassava",
  "Bananas (Matooke)",
  "Irish Potatoes",
  "Onions",
  "Coffee",
]

const UNIT_OPTIONS = ["kg", "bags", "crates", "bunches", "tonnes"]

export default function AddProducePage() {
  const router = useRouter()
  const { user, token } = useAuth()
  const [formData, setFormData] = useState({
    cropName: "Tomatoes",
    quantity: "100",
    unit: "kg",
    price: "1500",
    location: "Kampala",
    description: "",
  })
  const [images, setImages] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImages((prev) => [...prev, reader.result as string].slice(0, 5))
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const previewImage =
    images.length > 0 ? images[0] : getCropImage(formData.cropName || "Tomatoes")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      const category =
        formData.cropName === "Maize"
          ? "Grains"
          : formData.cropName === "Beans"
          ? "Legumes"
          : formData.cropName === "Cassava" || formData.cropName === "Irish Potatoes"
          ? "Tubers"
          : formData.cropName.includes("Banana")
          ? "Fruits"
          : "Vegetables"

      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          farmer_profile_id: user?.id ?? 1,
          farmer_name: user ? `${user.first_name} ${user.last_name}` : "John Okello",
          title: formData.cropName,
          category,
          available_quantity: Number(formData.quantity),
          unit: formData.unit,
          price_per_unit: Number(formData.price),
          district: formData.location,
          description:
            formData.description ||
            `Fresh Grade A ${formData.cropName} harvested in ${formData.location}.`,
          images: images.length > 0 ? images : [getCropImage(formData.cropName)],
        }),
      })

      const result = await response.json()
      if (!result.success) {
        throw new Error(result.error || "Failed to publish listing")
      }

      setSuccess(true)
      setTimeout(() => {
        router.push("/marketplace")
      }, 1200)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to publish listing")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            List Your Produce
          </h1>
          <p className="text-sm text-[#5A7265] mt-1">
            Add harvest details so verified buyers across Uganda can order directly.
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
            Listing published successfully! Redirecting to the marketplace...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Top split: form fields + live preview image (Screen 5) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-5">
                  <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Crop Name <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.cropName}
                    onChange={(e) => setFormData({ ...formData, cropName: e.target.value })}
                    required
                    className="w-full h-11 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  >
                    <option value="">Select Crop</option>
                    {CROP_OPTIONS.map((crop) => (
                      <option key={crop} value={crop}>
                        {crop}
                      </option>
                    ))}
                  </select>
                </div>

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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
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

                <div>
                  <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                    Location <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                    className="w-full h-11 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                  >
                    <option value="">Select Location</option>
                    {UGANDA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#063B22] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe your produce..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-3.5 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm text-[#0B2E1E] placeholder:text-[#7A9083] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 focus:border-[#118A44]"
                />
              </div>
            </div>

            {/* Right Preview Photo Card */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl overflow-hidden border border-[#DCE8DF] shadow-sm bg-[#F3F7F4]">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={previewImage}
                    alt={formData.cropName || "Produce preview"}
                    className="w-full h-full object-cover"
                  />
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
                    <img src={img} alt={`Upload ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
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
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E6EFE9]">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2.5 rounded-xl border border-[#CFDCD4] text-sm font-semibold text-[#063B22] hover:bg-[#F3F7F4] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-7 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
            >
              {isLoading ? "Publishing..." : "Publish Listing"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
