"use client"

import { useState } from "react"
import { ArrowUpRight, TrendingUp, MapPin } from "lucide-react"
import {
  CropPriceTrendsChart,
  TopCropsDonutChart,
} from "@/components/dashboard/Charts"

const REGIONAL_PRICES = [
  { crop: "Maize", kampala: "UGX 1,450", jinja: "UGX 1,380", mbale: "UGX 1,420", change: "+8%", demand: "High" },
  { crop: "Beans", kampala: "UGX 1,800", jinja: "UGX 1,750", mbale: "UGX 1,850", change: "+6%", demand: "High" },
  { crop: "Tomatoes", kampala: "UGX 1,200", jinja: "UGX 1,150", mbale: "UGX 1,280", change: "+5%", demand: "Medium" },
  { crop: "Cassava", kampala: "UGX 1,000", jinja: "UGX 950", mbale: "UGX 980", change: "+3%", demand: "Steady" },
  { crop: "Groundnuts", kampala: "UGX 2,200", jinja: "UGX 2,150", mbale: "UGX 2,300", change: "+10%", demand: "High" },
  { crop: "Rice", kampala: "UGX 1,600", jinja: "UGX 1,550", mbale: "UGX 1,620", change: "+7%", demand: "High" },
  { crop: "Coffee", kampala: "UGX 4,500", jinja: "UGX 4,200", mbale: "UGX 4,800", change: "+15%", demand: "Very High" },
  { crop: "Bananas", kampala: "UGX 800", jinja: "UGX 750", mbale: "UGX 850", change: "+2%", demand: "Medium" },
]

export default function MarketIntelligencePage() {
  const [period, setPeriod] = useState("Last 6 Months")

  const priceKpis = [
    { label: "Maize Price", value: "UGX 1,450/kg", change: "8%" },
    { label: "Beans Price", value: "UGX 1,800/kg", change: "6%" },
    { label: "Coffee Price", value: "UGX 4,500/kg", change: "15%" },
    { label: "Groundnuts", value: "UGX 2,200/kg", change: "10%" },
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
            Live wholesale crop price benchmarks and demand signals across Uganda.
          </p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="h-10 px-4 rounded-xl border border-[#D4E2D9] bg-white text-sm font-semibold text-[#063B22] focus:outline-none focus:ring-2 focus:ring-[#118A44]/40 self-start sm:self-auto"
        >
          <option value="Last 3 Months">Last 3 Months</option>
          <option value="Last 6 Months">Last 6 Months</option>
          <option value="Last 12 Months">Last 12 Months</option>
        </select>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {priceKpis.map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5"
          >
            <p className="text-xs font-semibold text-[#5A7265]">{item.label}</p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#063B22] mt-1.5 tracking-tight">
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
            Strong Eastern & Central demand
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-extrabold text-[#063B22]">
              Crop Price Trends
            </h2>
            <div className="flex items-center gap-4 text-xs font-semibold text-[#375245]">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#118A44]" />
                Maize
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                Beans
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
                Coffee
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                Groundnuts
              </span>
            </div>
          </div>
          <CropPriceTrendsChart period={period} />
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
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-4 h-4 text-[#118A44]" />
          <h2 className="text-lg font-extrabold text-[#063B22]">
            Regional Market Prices (per kg)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E2EBE5] text-left text-xs uppercase tracking-wider text-[#5A7265]">
                <th className="py-3 px-3 font-semibold">Crop</th>
                <th className="py-3 px-3 font-semibold">Kampala</th>
                <th className="py-3 px-3 font-semibold">Jinja</th>
                <th className="py-3 px-3 font-semibold">Mbale</th>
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
                  <td className="py-3 px-3 font-bold text-[#063B22]">{row.crop}</td>
                  <td className="py-3 px-3 font-medium text-[#1E3A2C]">{row.kampala}</td>
                  <td className="py-3 px-3 text-[#375245]">{row.jinja}</td>
                  <td className="py-3 px-3 text-[#375245]">{row.mbale}</td>
                  <td className="py-3 px-3 font-bold text-[#118A44]">{row.change}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        row.demand === "High"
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
