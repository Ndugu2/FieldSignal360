"use client"

import { useState } from "react"
import { Sprout, CloudSun, Droplets, MapPin, TrendingUp } from "lucide-react"
import { UgandaMap } from "@/components/dashboard/UgandaMap"

const PLOTS = [
  { name: "Plot A — Maize", acreage: "1.2 Acres", stage: "Grain Filling", health: 92, district: "Jinja" },
  { name: "Plot B — Beans", acreage: "0.7 Acres", stage: "Flowering", health: 86, district: "Jinja" },
  { name: "Plot C — Tomatoes", acreage: "0.5 Acres", stage: "Harvesting", health: 94, district: "Kampala" },
  { name: "Plot D — Cassava", acreage: "1.0 Acres", stage: "Vegetative", health: 88, district: "Iganga" },
]

export default function ProductionDashboardPage() {
  const [selectedSeason, setSelectedSeason] = useState("Season 2026B")

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            My Farm & Production
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            Monitor active acreage, crop health, rainfall conditions, and regional yields.
          </p>
        </div>

        <select
          value={selectedSeason}
          onChange={(e) => setSelectedSeason(e.target.value)}
          className="h-10 px-4 rounded-xl border border-[#D4E2D9] bg-white text-sm font-semibold text-[#063B22] self-start sm:self-auto"
        >
          <option value="Season 2026B">Season 2026B</option>
          <option value="Season 2026A">Season 2026A</option>
          <option value="Season 2025B">Season 2025B</option>
        </select>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Total Area Planted", value: "3.4 Acres", icon: Sprout },
          { label: "Expected Harvest", value: "5,600 kg", icon: TrendingUp },
          { label: "Soil Moisture", value: "68%", icon: Droplets },
          { label: "Weather Forecast", value: "27°C Sunny", icon: CloudSun },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#E6F5EC] flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-[#0E7A3D]" />
              </div>
              <p className="text-2xl font-extrabold text-[#063B22]">{stat.value}</p>
              <p className="text-xs font-medium text-[#5A7265] mt-1">{stat.label}</p>
            </div>
          )
        })}
      </div>

      {/* Plots + Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#063B22]">Active Farm Plots</h2>
          {PLOTS.map((plot) => (
            <div
              key={plot.name}
              className="p-4 rounded-xl bg-[#F7FAF8] border border-[#E8F0EB] space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-sm text-[#063B22]">{plot.name}</h3>
                  <p className="text-xs text-[#5A7265] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#118A44]" />
                    {plot.district} • {plot.acreage} • {plot.stage}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-xs font-bold">
                  {plot.health}% Healthy
                </span>
              </div>
              <div className="w-full h-2 bg-[#E2EBE5] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#118A44] rounded-full"
                  style={{ width: `${plot.health}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-[#063B22] mb-4">
            Regional Yield Map
          </h2>
          <UgandaMap />
        </div>
      </div>
    </div>
  )
}
