"use client"

import Link from "next/link"
import { MapPin, ArrowRight, Download } from "lucide-react"
import { UgandaMap } from "@/components/dashboard/UgandaMap"
import { downloadCsv } from "@/lib/csv-export"

const PROGRAMS = [
  { name: "Training", progress: 72 },
  { name: "Seeds", progress: 65 },
  { name: "Market Access", progress: 78 },
]

const ACTIVE_PROJECTS = [
  {
    name: "Sustainable Farming Initiative",
    region: "Kampala",
    farmers: 2150,
    progress: 75,
    status: "Active",
  },
  {
    name: "Eastern Maize Value Chain",
    region: "Mbale",
    farmers: 1540,
    progress: 82,
    status: "Active",
  },
  {
    name: "Youth Agribusiness Hub",
    region: "Jinja",
    farmers: 1380,
    progress: 64,
    status: "Active",
  },
  {
    name: "Northern Climate Resilience",
    region: "Gulu",
    farmers: 1120,
    progress: 58,
    status: "Active",
  },
]

export default function NGODashboard() {
  const kpis = [
    { value: "8,250", label: "Farmers" },
    { value: "120", label: "Projects" },
    { value: "UGX 890M", label: "Impact Value" },
  ]

  return (
    <div className="space-y-6">
      {/* Header (Screen 9 - NGO Dashboard) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#063B22]">
            NGO Dashboard
          </h1>
          <p className="text-sm text-[#4A6557] mt-1">
            Track regional farmer outreach, programs, and community impact across Uganda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                "fieldsignal360-ngo-programs.csv",
                ["Program", "Region", "Farmers", "Progress (%)", "Status"],
                ACTIVE_PROJECTS.map((p) => [p.name, p.region, p.farmers, p.progress, p.status])
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#D4E2D9] bg-white hover:bg-[#E6F5EC] text-xs font-bold text-[#063B22] transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#118A44]" />
            Export CSV
          </button>
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#118A44] hover:text-[#063B22]"
          >
            Open Admin Dashboard <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-6"
          >
            <p className="text-3xl font-extrabold text-[#063B22] tracking-tight">
              {kpi.value}
            </p>
            <p className="text-sm font-medium text-[#5A7265] mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Map + Program Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-[#063B22] mb-4">
            Regional Footprint — Uganda
          </h2>
          <UgandaMap />
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#063B22] mb-5">
              Program Overview
            </h2>

            <div className="space-y-6">
              {PROGRAMS.map((prog) => (
                <div key={prog.name}>
                  <div className="flex items-center justify-between text-sm font-semibold mb-2">
                    <span className="text-[#1E3A2C]">{prog.name}</span>
                    <span className="text-[#063B22] font-extrabold">{prog.progress}%</span>
                  </div>
                  <div className="w-full h-3 bg-[#E6EFE9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#0E7A3D] to-[#22C55E] rounded-full transition-all"
                      style={{ width: `${prog.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#E6EFE9] flex items-center justify-between text-xs text-[#4A6557]">
            <span>6 active Ugandan regions monitored</span>
            <Link href="/dashboard/prices" className="font-semibold text-[#118A44] hover:underline">
              View Market Impact →
            </Link>
          </div>
        </div>
      </div>

      {/* Active Projects */}
      <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-[#063B22] mb-4">
          Active Field Programs
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ACTIVE_PROJECTS.map((project) => (
            <div
              key={project.name}
              className="p-4 rounded-xl bg-[#F7FAF8] border border-[#E4EEE8] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-sm text-[#063B22]">{project.name}</h3>
                  <p className="text-xs text-[#5A7265] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#118A44]" />
                    {project.region} • {project.farmers.toLocaleString()} farmers
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E6F5EC] text-[#0E7A3D] text-[11px] font-semibold">
                  {project.status}
                </span>
              </div>
              <div className="w-full h-2 bg-[#E2EBE5] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#118A44] rounded-full"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
