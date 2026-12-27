"use client"

import { useState, useEffect } from "react"
import {
  Plus,
  Sprout,
  Droplets,
  Calendar,
  MapPin,
  X,
  Loader2,
} from "lucide-react"
import {
  CROP_CATEGORIES_META,
  getCategoryMeta,
  getCropImage,
  UGANDA_DISTRICTS,
} from "@/lib/mock-data"
import Image from "next/image"
import { useAuth } from "@/contexts/AuthContext"

interface CropApiRecord {
  id: number
  name: string
  category?: string
  image_url?: string
}

interface CropRecord {
  id: number
  name: string
  category: string
  variety: string
  district: string
  acreage: string
  plantedDate: string
  expectedHarvest: string
  stage: "Seedling" | "Vegetative" | "Flowering" | "Ready to Harvest"
  health: number
  moisture: number
  image: string
}

const INITIAL_CROPS: CropRecord[] = []

function stageBadge(stage: CropRecord["stage"]) {
  switch (stage) {
    case "Ready to Harvest":
      return "bg-[#E6F5EC] text-[#0E7A3D]"
    case "Flowering":
      return "bg-amber-100 text-amber-800"
    case "Vegetative":
      return "bg-blue-100 text-blue-800"
    default:
      return "bg-emerald-50 text-emerald-700"
  }
}

export default function CropsPage() {
  const { token } = useAuth()
  const [crops, setCrops] = useState<CropRecord[]>(INITIAL_CROPS)
  const [isLoading, setIsLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState<string>("All")
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    // Fetch crops from backend
    const fetchCrops = async () => {
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" }
        if (token) headers["Authorization"] = `Bearer ${token}`

        const [cropsRes] = await Promise.all([
          fetch("/api/crops", { headers }),
        ])

        const cropsData = await cropsRes.json()


        if (cropsData?.success && Array.isArray(cropsData.data)) {
          // Transform crops to our CropRecord format
          const mapped = (cropsData.data as CropApiRecord[]).map((c) => ({
            id: c.id,
            name: c.name,
            category: c.category || "Cereals and grains",
            variety: "",
            district: "Mbale",
            acreage: "0.5 Acres",
            plantedDate: "Today",
            expectedHarvest: "2027-03-20",
            stage: "Seedling" as const,
            health: 90,
            moisture: 70,
            image: c.image_url || getCropImage(c.name),
          }))
          setCrops(mapped)
        }
      } catch {
        // fallback to defaults on error
        setCrops(INITIAL_CROPS)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCrops()
  }, [token])
  const [newCrop, setNewCrop] = useState({
    category: CROP_CATEGORIES_META[0].name,
    name: CROP_CATEGORIES_META[0].crops[0],
    variety: "",
    district: "Jinja",
    acreage: "0.5",
    expectedHarvest: "2027-03-20",
  })

  const modalCategoryMeta = getCategoryMeta(newCrop.category)

  const filteredCrops =
    activeCategory === "All"
      ? crops
      : crops.filter((c) => c.category === activeCategory)

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" }
      if (token) headers["Authorization"] = `Bearer ${token}`

      const res = await fetch("/api/crops", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: newCrop.name,
          category: newCrop.category,
          description: `${newCrop.variety || "Local"} variety planted in ${newCrop.district}`,
          growing_season: "Annual",
          typical_yield_per_ha: Number(newCrop.acreage) * 10,
        }),
      })

      const result = await res.json()
      if (result?.success && result.data) {
        const created: CropRecord = {
          id: result.data.id,
          name: result.data.name,
          category: result.data.category || newCrop.category,
          variety: newCrop.variety || "Local Improved Variety",
          district: newCrop.district,
          acreage: `${newCrop.acreage} Acres`,
          plantedDate: "Today",
          expectedHarvest: newCrop.expectedHarvest,
          stage: "Seedling",
          health: 90,
          moisture: 70,
          image: result.data.image_url || getCropImage(newCrop.name),
        }
        setCrops((prev) => [created, ...prev])
        setModalOpen(false)
        setNewCrop({
          category: CROP_CATEGORIES_META[0].name,
          name: CROP_CATEGORIES_META[0].crops[0],
          variety: "",
          district: "Jinja",
          acreage: "0.5",
          expectedHarvest: "2027-03-20",
        })
      }
    } catch {
      // fallback to local-only add
      const created: CropRecord = {
        id: Date.now(),
        name: newCrop.name,
        category: newCrop.category,
        variety: newCrop.variety || "Local Improved Variety",
        district: newCrop.district,
        acreage: `${newCrop.acreage} Acres`,
        plantedDate: "Today",
        expectedHarvest: newCrop.expectedHarvest,
        stage: "Seedling",
        health: 90,
        moisture: 70,
        image: getCropImage(newCrop.name),
      }
      setCrops((prev) => [created, ...prev])
      setModalOpen(false)
      setNewCrop({
        category: CROP_CATEGORIES_META[0].name,
        name: CROP_CATEGORIES_META[0].crops[0],
        variety: "",
        district: "Jinja",
        acreage: "0.5",
        expectedHarvest: "2027-03-20",
      })
    } finally {
      setIsLoading(false)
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            My Crops
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            Register and manage farm plots organized across all 6 agricultural categories.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Crop Plot
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategory("All")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            activeCategory === "All"
              ? "bg-[#0E7A3D] text-white"
              : "bg-white border border-[#DCE8DF] text-[#375245] hover:bg-[#E6F5EC]"
          }`}
        >
          All Categories ({crops.length})
        </button>
        {CROP_CATEGORIES_META.map((cat) => {
          const count = crops.filter((c) => c.category === cat.name).length
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.name)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                activeCategory === cat.name
                  ? "bg-[#0E7A3D] text-white"
                  : "bg-white border border-[#DCE8DF] text-[#375245] hover:bg-[#E6F5EC]"
              }`}
            >
              {cat.shortName} ({count})
            </button>
          )
        })}
      </div>

      {/* Crop Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredCrops.map((crop) => {
          const meta = getCategoryMeta(crop.category)
          return (
            <div
              key={crop.id}
              className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm overflow-hidden flex flex-col sm:flex-row"
            >
              <div className="sm:w-44 h-44 sm:h-auto shrink-0 bg-[#F2F6F3]">
                <Image src={crop.image} alt={crop.name} fill unoptimized sizes="(max-width: 640px) 100vw, 176px" className="object-cover" />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block mb-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          meta.priority === "High priority"
                            ? "bg-[#E6F5EC] text-[#0E7A3D]"
                            : "bg-indigo-100 text-indigo-800"
                        }`}
                      >
                        {meta.shortName} • {meta.priority}
                      </span>
                      <h3 className="text-lg font-extrabold text-[#063B22]">{crop.name}</h3>
                      <p className="text-xs text-[#5A7265]">{crop.variety}</p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${stageBadge(crop.stage)}`}
                    >
                      {crop.stage}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-[#375245]">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#118A44]" />
                      {crop.district}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Sprout className="w-3.5 h-3.5 text-[#118A44]" />
                      {crop.acreage}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Droplets className="w-3.5 h-3.5 text-blue-600" />
                      Moisture: {crop.moisture}%
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#118A44]" />
                      {crop.expectedHarvest}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-[#5A7265]">Crop Health Index</span>
                    <span className="text-[#063B22]">{crop.health}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#E6EFE9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#0E7A3D] to-[#22C55E] rounded-full"
                      style={{ width: `${crop.health}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Add Crop Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-6 shadow-2xl border border-[#DCE8DF] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#063B22]">Add New Crop Plot</h3>
              <button
                type="button"
                aria-label="Close add crop dialog"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#5A7265] hover:bg-[#F3F7F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">
                Agricultural Category
              </label>
              <select
                value={newCrop.category}
                onChange={(e) => {
                  const meta = getCategoryMeta(e.target.value)
                  setNewCrop({
                    ...newCrop,
                    category: meta.name,
                    name: meta.crops[0] || "",
                  })
                }}
                className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              >
                {CROP_CATEGORIES_META.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name} ({cat.priority})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">Crop</label>
              <select
                value={newCrop.name}
                onChange={(e) => setNewCrop({ ...newCrop, name: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              >
                {modalCategoryMeta.crops.map((crop) => (
                  <option key={crop} value={crop}>
                    {crop}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">Seed Variety</label>
              <input
                placeholder="e.g., Longe 10H"
                value={newCrop.variety}
                onChange={(e) => setNewCrop({ ...newCrop, variety: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#063B22] mb-1">District</label>
                <select
                  value={newCrop.district}
                  onChange={(e) => setNewCrop({ ...newCrop, district: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
                >
                  {UGANDA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#063B22] mb-1">Acreage</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={newCrop.acreage}
                  onChange={(e) => setNewCrop({ ...newCrop, acreage: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">Expected Harvest Date</label>
              <input
                type="date"
                value={newCrop.expectedHarvest}
                onChange={(e) => setNewCrop({ ...newCrop, expectedHarvest: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#D4E2D9] text-sm font-semibold text-[#063B22]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold"
              >
                Save Plot
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
