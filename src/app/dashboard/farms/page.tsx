"use client"

import { useState, useEffect } from "react"
import { Plus, MapPin, Ruler, Loader2, X } from "lucide-react"
import Image from "next/image"
import { useAuth } from "@/contexts/AuthContext"
import { UGANDA_DISTRICTS } from "@/lib/mock-data"

interface Location {
  id: number
  district: string
}

interface Farm {
  id: number
  name: string
  district: string
  description?: string
  total_area_ha?: number
  certification_info?: string
  image_url?: string
}

export default function FarmsPage() {
  const { token } = useAuth()
  const [farms, setFarms] = useState<Farm[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    name: "",
    district: "Jinja",
    description: "",
    total_area_ha: "",
    certification_info: "",
  })

  useEffect(() => {
    if (!token) return
    const fetchFarms = async () => {
      setIsLoading(true)
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" }
        if (token) headers["Authorization"] = `Bearer ${token}`

        const res = await fetch("/api/farms", { headers })
        const data = await res.json()
        if (data?.success && Array.isArray(data.data)) {
          setFarms(data.data)
        }
      } catch {
        // fallback to empty list
      } finally {
        setIsLoading(false)
      }
    }
    fetchFarms()
  }, [token])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsSaving(true)

    try {
      // Find location ID for district
      const locRes = await fetch("/api/locations")
      const locData = await locRes.json()
      let locationId = 0
      if (locData?.success && Array.isArray(locData.data)) {
        const loc = (locData.data as Location[]).find((l) => l.district === formData.district)
        if (loc) locationId = loc.id
      }

      if (!locationId) {
        // Create location if not found
        const createLocRes = await fetch("/api/locations", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify({ district: formData.district, region: "Eastern" }),
        })
        const createLocData = await createLocRes.json()
        if (createLocData?.success && createLocData.data?.id) {
          locationId = createLocData.data.id
        }
      }

      const headers: Record<string, string> = { "Content-Type": "application/json" }
      if (token) headers["Authorization"] = `Bearer ${token}`

      const res = await fetch("/api/farms", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: formData.name,
          location_id: locationId,
          district: formData.district,
          description: formData.description,
          total_area_ha: formData.total_area_ha ? Number(formData.total_area_ha) : undefined,
          certification_info: formData.certification_info,
        }),
      })

      const data = await res.json()
      if (data?.success && data.data) {
        setFarms((prev) => [...prev, data.data])
        setModalOpen(false)
        setFormData({ name: "", district: "Jinja", description: "", total_area_ha: "", certification_info: "" })
      } else {
        setError(data.error || "Failed to create farm")
      }
    } catch {
      setError("Failed to create farm")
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">My Farms</h1>
          <p className="text-sm text-[#4A6557] mt-1">Register and manage your farm locations and plots.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Farm
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {farms.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border border-[#E2EBE5] p-8 text-center">
            <p className="text-[#5A7265]">No farms registered yet. Click &quot;Add Farm&quot; to get started.</p>
          </div>
        ) : (
          farms.map((farm) => (
            <div key={farm.id} className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="text-lg font-extrabold text-[#063B22]">{farm.name}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#5A7265] mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#118A44]" />
                    {farm.district}
                  </div>
                  {farm.total_area_ha && (
                    <div className="flex items-center gap-1.5 text-xs text-[#5A7265] mt-1">
                      <Ruler className="w-3.5 h-3.5 text-[#118A44]" />
                      {farm.total_area_ha} hectares
                    </div>
                  )}
                  {farm.description && <p className="text-sm text-[#4A6557] mt-2">{farm.description}</p>}
                  {farm.certification_info && (
                    <div className="mt-2 px-2 py-1 rounded bg-[#E6F5EC] text-[10px] font-semibold text-[#0E7A3D]">
                      {farm.certification_info}
                    </div>
                  )}
                </div>
                {farm.image_url && (
                  <div className="w-20 h-20 rounded-xl bg-[#F2F6F3] overflow-hidden shrink-0">
                    <Image src={farm.image_url} alt={farm.name} fill unoptimized sizes="80px" className="object-cover" />
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <form onSubmit={handleAdd} onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-6 shadow-2xl border border-[#DCE8DF] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#063B22]">Add New Farm</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg text-[#5A7265] hover:bg-[#F3F7F4]">
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">Farm Name</label>
              <input
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">District</label>
              <select
                required
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              >
                {UGANDA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">Total Area (hectares)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={formData.total_area_ha}
                onChange={(e) => setFormData({ ...formData, total_area_ha: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">Description</label>
              <textarea
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#063B22] mb-1">Certification Info</label>
              <input
                value={formData.certification_info}
                onChange={(e) => setFormData({ ...formData, certification_info: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#D4E2D9] bg-[#FAFDFB] text-sm"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2.5 rounded-xl border border-[#D4E2D9] text-sm font-semibold text-[#063B22]">
                Cancel
              </button>
              <button type="submit" disabled={isSaving} className="flex-1 py-2.5 rounded-xl bg-[#0E7A3D] hover:bg-[#0B6231] text-white text-sm font-semibold disabled:opacity-60">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin inline" /> : "Save Farm"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
