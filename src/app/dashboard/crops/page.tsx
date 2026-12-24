"use client"

import { useState } from "react"
import {
  Plus,
  Sprout,
  Droplets,
  Calendar,
  MapPin,
  X,
} from "lucide-react"
import { getCropImage, UGANDA_DISTRICTS } from "@/lib/mock-data"

interface CropRecord {
  id: number
  name: string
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

const INITIAL_CROPS: CropRecord[] = [
  {
    id: 1,
    name: "Maize",
    variety: "Longe 10H Hybrid",
    district: "Jinja",
    acreage: "1.5 Acres",
    plantedDate: "Sep 14, 2026",
    expectedHarvest: "Jan 10, 2027",
    stage: "Ready to Harvest",
    health: 92,
    moisture: 64,
    image: "/images/maize.jpg",
  },
  {
    id: 2,
    name: "Beans",
    variety: "NABE 15 (Nambale)",
    district: "Mbale",
    acreage: "0.8 Acres",
    plantedDate: "Oct 05, 2026",
    expectedHarvest: "Jan 02, 2027",
    stage: "Flowering",
    health: 88,
    moisture: 71,
    image: "/images/beans.jpg",
  },
  {
    id: 3,
    name: "Tomatoes",
    variety: "Assila F1",
    district: "Kampala",
    acreage: "0.5 Acres",
    plantedDate: "Oct 12, 2026",
    expectedHarvest: "Dec 30, 2026",
    stage: "Ready to Harvest",
    health: 95,
    moisture: 76,
    image: "/images/tomatoes.jpg",
  },
  {
    id: 4,
    name: "Cassava",
    variety: "NAROCASS 1",
    district: "Iganga",
    acreage: "1.2 Acres",
    plantedDate: "Jun 20, 2026",
    expectedHarvest: "Mar 15, 2027",
    stage: "Vegetative",
    health: 86,
    moisture: 58,
    image: "/images/cassava.jpg",
  },
]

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
  const [crops, setCrops] = useState<CropRecord[]>(INITIAL_CROPS)
  const [modalOpen, setModalOpen] = useState(false)
  const [newCrop, setNewCrop] = useState({
    name: "Tomatoes",
    variety: "",
    district: "Jinja",
    acreage: "0.5",
    expectedHarvest: "2027-03-20",
  })

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const created: CropRecord = {
      id: Date.now(),
      name: newCrop.name,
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
    setNewCrop({ name: "Tomatoes", variety: "", district: "Jinja", acreage: "0.5", expectedHarvest: "2027-03-20" })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            My Crops
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            Track planting schedules, crop growth stages, moisture levels, and expected harvests.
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

      {/* Crop Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {crops.map((crop) => (
          <div
            key={crop.id}
            className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm overflow-hidden flex flex-col sm:flex-row"
          >
            <div className="sm:w-44 h-44 sm:h-auto shrink-0 bg-[#F2F6F3]">
              <img
                src={crop.image}
                alt={crop.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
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
        ))}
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
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#DCE8DF] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#063B22]">Add New Crop Plot</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#5A7265] hover:bg-[#F3F7F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">Crop</label>
              <select
                value={newCrop.name}
                onChange={(e) => setNewCrop({ ...newCrop, name: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              >
                <option value="Tomatoes">Tomatoes</option>
                <option value="Maize">Maize</option>
                <option value="Beans">Beans</option>
                <option value="Cassava">Cassava</option>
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

            <div className="grid grid-cols-2 gap-3">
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
