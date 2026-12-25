"use client"

import { useState } from "react"
import { ArrowUpRight, TrendingUp, MapPin, Download } from "lucide-react"
import { downloadCsv } from "@/lib/csv-export"
import {
  CropPriceTrendsChart,
  TopCropsDonutChart,
  CROP_PRICE_SERIES,
} from "@/components/dashboard/Charts"

const REGIONAL_PRICES = [
  { crop: "Maize", category: "Cereals", kampala: "1,450", jinja: "1,200", mbale: "1,350", soroti: "1,280", iganga: "1,220", change: "+8%", demand: "High" },
  { crop: "Rice (Super)", category: "Cereals", kampala: "3,400", jinja: "3,250", mbale: "3,300", soroti: "3,150", iganga: "3,200", change: "+7%", demand: "High" },
  { crop: "Beans", category: "Legumes", kampala: "1,900", jinja: "1,750", mbale: "1,800", soroti: "1,850", iganga: "1,780", change: "+6%", demand: "High" },
  { crop: "Groundnuts", category: "Legumes", kampala: "3,900", jinja: "3,750", mbale: "3,850", soroti: "3,800", iganga: "3,700", change: "+10%", demand: "High" },
  { crop: "Cassava", category: "Roots", kampala: "1,100", jinja: "1,000", mbale: "980", soroti: "950", iganga: "1,000", change: "+3%", demand: "Steady" },
  { crop: "Bananas (per kg eq.)", category: "Fruits", kampala: "1,050", jinja: "950", mbale: "900", soroti: "1,100", iganga: "980", change: "+4%", demand: "Medium" },
  { crop: "Tomatoes", category: "Vegetables", kampala: "1,500", jinja: "1,350", mbale: "1,280", soroti: "1,400", iganga: "1,320", change: "+5%", demand: "Medium" },
  { crop: "Arabica Coffee", category: "Cash crops", kampala: "9,800", jinja: "9,200", mbale: "9,600", soroti: "—", iganga: "—", change: "+15%", demand: "Very High" },
]

export default function MarketIntelligencePage() {
  const [period, setPeriod] = useState("Last 6 Months")
  const [activeSeries, setActiveSeries] = useState<string[]>([
    "Maize",
    "Beans",
    "Groundnuts",
    "Rice",
  ])

  const toggleSeries = (name: string) => {
    setActiveSeries((prev) => {
      if (prev.includes(name)) {
        return prev.length === 1 ? prev : prev.filter((s) => s !== name)
      }
      return [...prev, name]
    })
  }

  const priceKpis = [
    { label: "Maize", value: "UGX 1,450/kg", change: "+8%" },
    { label: "Beans", value: "UGX 1,800/kg", change: "+6%" },
    { label: "Groundnuts", value: "UGX 3,800/kg", change: "+10%" },
    { label: "Arabica Coffee", value: "UGX 9,500/kg", change: "+15%" },
  ]

  return (
    <div className="space-y-6">
      {/* Header (Screen 7) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            Market Intelligence
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            Wholesale crop price benchmarks and demand signals aligned with Eastern Uganda listings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                "fieldsignal360-regional-prices.csv",
                ["Crop", "Category", "Kampala (UGX/kg)", "Jinja (UGX/kg)", "Mbale (UGX/kg)", "Soroti (UGX/kg)", "Iganga (UGX/kg)", "Change", "Demand"],
                REGIONAL_PRICES.map((r) => [r.crop, r.category, r.kampala, r.jinja, r.mbale, r.soroti, r.iganga, r.change, r.demand])
              )
            }
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-[#D4E2D9] bg-white hover:bg-[#E6F5EC] text-xs font-bold text-[#063B22] transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#118A44]" />
            Export CSV
          </button>
          <label className="sr-only" htmlFor="intel-period">
            Select trend timeframe
          </label>
          <select
            id="intel-period"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="h-10 px-4 rounded-xl border border-[#D4E2D9] bg-white text-sm font-semibold text-[#063B22] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40"
          >
            <option value="Last 3 Months">Last 3 Months</option>
            <option value="Last 6 Months">Last 6 Months</option>
            <option value="Last 12 Months">Last 12 Months</option>
          </select>
        </div>
      </div>

      {/* Balanced 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {priceKpis.map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5"
          >
            <p className="text-xs font-semibold text-[#5A7265]">{item.label}</p>
            <p className="text-xl font-extrabold text-[#063B22] mt-1.5 tracking-tight">
              {item.value}
            </p>
            <p className="mt-1.5 inline-flex items-center gap-0.5 text-xs font-bold text-[#118A44]">
              <ArrowUpRight className="w-3.5 h-3.5" />
              {item.change}
            </p>
          </div>
        ))}

        <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 flex flex-col justify-between">
          <p className="text-xs font-semibold text-[#5A7265]">Market Demand</p>
          <div className="flex items-center justify-between mt-1">
            <p className="text-2xl font-extrabold text-[#063B22]">High</p>
            <div className="w-9 h-9 rounded-xl bg-[#E6F5EC] flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#0E7A3D]" />
            </div>
          </div>
          <p className="text-xs text-[#118A44] font-semibold mt-1">
            Eastern & Central peak
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#063B22]">
                Crop Price Trends
              </h2>
              <p className="text-[11px] text-[#5A7265]">
                Click a crop to toggle it (axis auto-scales cleanly)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {CROP_PRICE_SERIES.map((s) => {
                const active = activeSeries.includes(s.name)
                return (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => toggleSeries(s.name)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                      active
                        ? "bg-[#E6F5EC] border-[#B2E2C5] text-[#063B22]"
                        : "bg-[#F3F7F4] border-[#E2EBE5] text-[#6B8476] opacity-70 hover:opacity-100"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.name}
                  </button>
                )
              })}
            </div>
          </div>
          <CropPriceTrendsChart period={period} visibleSeries={activeSeries} />
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6 flex flex-col">
          <h2 className="text-lg font-extrabold text-[#063B22] mb-4">Top Crops</h2>
          <div className="flex-1 flex items-center justify-center">
            <TopCropsDonutChart />
          </div>
        </div>
      </div>

      {/* Regional Price Matrix */}
      <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#118A44]" />
            <h2 className="text-lg font-extrabold text-[#063B22]">
              Regional Market Prices (UGX / kg)
            </h2>
          </div>
          <span className="text-[11px] font-medium text-[#5A7265]">
            All 6 categories represented
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E2EBE5] text-left text-xs uppercase tracking-wider text-[#5A7265]">
                <th className="py-3 px-3 font-semibold">Crop</th>
                <th className="py-3 px-3 font-semibold">Category</th>
                <th className="py-3 px-3 font-semibold">Kampala</th>
                <th className="py-3 px-3 font-semibold">Jinja</th>
                <th className="py-3 px-3 font-semibold">Mbale</th>
                <th className="py-3 px-3 font-semibold">Soroti</th>
                <th className="py-3 px-3 font-semibold">Iganga</th>
                <th className="py-3 px-3 font-semibold">Change</th>
                <th className="py-3 px-3 font-semibold">Demand</th>
              </tr>
            </thead>
            <tbody>
              {REGIONAL_PRICES.map((row) => (
                <tr
                  key={row.crop}
                  className="border-b border-[#EEF4F0] last:border-0 hover:bg-[#F7FAF8]"
                >
                  <td className="py-3 px-3 font-bold text-[#063B22] whitespace-nowrap">{row.crop}</td>
                  <td className="py-3 px-3 text-xs text-[#5A7265] whitespace-nowrap">{row.category}</td>
                  <td className="py-3 px-3 font-medium text-[#1E3A2C] whitespace-nowrap">{row.kampala}</td>
                  <td className="py-3 px-3 text-[#375245] whitespace-nowrap">{row.jinja}</td>
                  <td className="py-3 px-3 text-[#375245] whitespace-nowrap">{row.mbale}</td>
                  <td className="py-3 px-3 text-[#375245] whitespace-nowrap">{row.soroti}</td>
                  <td className="py-3 px-3 text-[#375245] whitespace-nowrap">{row.iganga}</td>
                  <td className="py-3 px-3 font-bold text-[#118A44] whitespace-nowrap">{row.change}</td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        row.demand === "High" || row.demand === "Very High"
                          ? "bg-[#E6F5EC] text-[#0E7A3D]"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {row.demand}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
