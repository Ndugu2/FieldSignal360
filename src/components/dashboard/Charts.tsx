"use client"

import { useState } from "react"

// Smooth area + line chart for Farmer Dashboard (Screen 3)
export function SalesTrendChart() {
  const data = [
    { month: "Jan", value: 1.4, label: "UGX 1.4M" },
    { month: "Feb", value: 1.9, label: "UGX 1.9M" },
    { month: "Mar", value: 2.3, label: "UGX 2.3M" },
    { month: "Apr", value: 2.8, label: "UGX 2.8M" },
    { month: "May", value: 2.7, label: "UGX 2.7M" },
    { month: "Jun", value: 3.6, label: "UGX 4.8M" },
  ]

  const [hovered, setHovered] = useState<number>(5)

  const width = 520
  const height = 220
  const padLeft = 42
  const padRight = 22
  const padTop = 30
  const padBottom = 34
  const maxVal = 4

  const innerW = width - padLeft - padRight
  const innerH = height - padTop - padBottom

  const points = data.map((d, i) => ({
    x: padLeft + (i / (data.length - 1)) * innerW,
    y: padTop + innerH - (d.value / maxVal) * innerH,
    ...d,
  }))

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ")

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`

  const activePoint = points[hovered]

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[340px]">
        <defs>
          <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16A34A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#16A34A" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Grid lines & Y-axis */}
        {[0, 1, 2, 3, 4].map((tick) => {
          const y = padTop + innerH - (tick / maxVal) * innerH
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#E5EFE8"
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#5A7265"
                fontWeight="500"
              >
                {tick}M
              </text>
            </g>
          )
        })}

        {/* Area */}
        <path d={areaPath} fill="url(#salesFill)" />

        {/* Line */}
        <path
          d={linePath}
          fill="none"
          stroke="#118A44"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points & X-axis */}
        {points.map((p, i) => (
          <g
            key={p.month}
            className="cursor-pointer"
            onMouseEnter={() => setHovered(i)}
            onClick={() => setHovered(i)}
          >
            <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
            <circle
              cx={p.x}
              cy={p.y}
              r={hovered === i ? 6 : 4}
              fill={hovered === i ? "#063B22" : "#118A44"}
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <text
              x={p.x}
              y={height - 10}
              textAnchor="middle"
              fontSize="11.5"
              fill={hovered === i ? "#063B22" : "#5A7265"}
              fontWeight={hovered === i ? "700" : "500"}
            >
              {p.month}
            </text>
          </g>
        ))}

        {/* Tooltip pill */}
        {activePoint && (
          <g transform={`translate(${Math.min(Math.max(activePoint.x - 42, padLeft), width - 102)}, ${Math.max(activePoint.y - 36, 4)})`}>
            <rect width="84" height="24" rx="8" fill="#118A44" />
            <text
              x="42"
              y="16"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#FFFFFF"
              className="sales-tooltip-text"
            >
              {activePoint.label}
            </text>
          </g>
        )}
      </svg>
    </div>
  )
}

// Multi-series line chart for Market Intelligence (Screen 7)
export function CropPriceTrendsChart({ period }: { period: string }) {
  const months =
    period === "Last 3 Months"
      ? ["Apr", "May", "Jun"]
      : period === "Last 12 Months"
      ? ["Jan", "Mar", "May", "Jul", "Sep", "Nov"]
      : ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]

  const series = [
    {
      name: "Maize",
      color: "#118A44",
      values:
        period === "Last 3 Months"
          ? [1290, 1380, 1450]
          : period === "Last 12 Months"
          ? [1100, 1180, 1250, 1320, 1400, 1450]
          : [1100, 1220, 1300, 1250, 1400, 1450],
    },
    {
      name: "Beans",
      color: "#2563EB",
      values:
        period === "Last 3 Months"
          ? [1640, 1710, 1800]
          : period === "Last 12 Months"
          ? [1450, 1540, 1600, 1690, 1750, 1800]
          : [1300, 1420, 1550, 1620, 1700, 1800],
    },
    {
      name: "Coffee",
      color: "#DC2626",
      values:
        period === "Last 3 Months"
          ? [4200, 4350, 4500]
          : period === "Last 12 Months"
          ? [3500, 3800, 4100, 4200, 4350, 4500]
          : [3500, 3700, 3900, 4200, 4350, 4500],
    },
    {
      name: "Groundnuts",
      color: "#F59E0B",
      values:
        period === "Last 3 Months"
          ? [2000, 2100, 2200]
          : period === "Last 12 Months"
          ? [1700, 1800, 1900, 2000, 2100, 2200]
          : [1700, 1800, 1900, 2000, 2100, 2200],
    },
  ]

  const width = 520
  const height = 225
  const padLeft = 44
  const padRight = 18
  const padTop = 18
  const padBottom = 34
  const minVal = 500
  const maxVal = 2000

  const innerW = width - padLeft - padRight
  const innerH = height - padTop - padBottom

  const getX = (i: number) =>
    padLeft + (i / Math.max(months.length - 1, 1)) * innerW
  const getY = (v: number) =>
    padTop + innerH - ((v - minVal) / (maxVal - minVal)) * innerH

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[340px]">
        {[500, 1000, 1500, 2000].map((tick) => {
          const y = getY(tick)
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#E5EFE8"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#5A7265"
              >
                {tick >= 1000 ? `${tick / 1000}k` : tick}
              </text>
            </g>
          )
        })}

        {months.map((m, i) => (
          <text
            key={m}
            x={getX(i)}
            y={height - 10}
            textAnchor="middle"
            fontSize="11.5"
            fill="#5A7265"
            fontWeight="500"
          >
            {m}
          </text>
        ))}

        {series.map((s) => {
          const path = s.values
            .map((v, i) => `${i === 0 ? "M" : "L"} ${getX(i).toFixed(1)} ${getY(v).toFixed(1)}`)
            .join(" ")
          return (
            <g key={s.name}>
              <path
                d={path}
                fill="none"
                stroke={s.color}
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {s.values.map((v, i) => (
                <circle
                  key={`${s.name}-${i}`}
                  cx={getX(i)}
                  cy={getY(v)}
                  r="3.8"
                  fill={s.color}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                >
                  <title>{`${s.name} (${months[i]}): UGX ${v.toLocaleString()}/kg`}</title>
                </circle>
              ))}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

// Donut chart for Top Crops (Screen 7)
export function TopCropsDonutChart() {
  const segments = [
    { name: "Maize", percent: 40, color: "#118A44" },
    { name: "Beans", percent: 35, color: "#1D4ED8" },
    { name: "Tomatoes", percent: 25, color: "#DC2626" },
  ]

  const size = 160
  const strokeWidth = 24
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius

  let cumulativeOffset = 0

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
      <div className="relative w-40 h-40 shrink-0">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
          {segments.map((seg) => {
            const dash = (seg.percent / 100) * circumference
            const offset = -cumulativeOffset
            cumulativeOffset += dash
            return (
              <circle
                key={seg.name}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={offset}
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-lg font-bold text-[#063B22]">100%</span>
          <span className="text-[11px] text-[#5A7265]">Top Crops</span>
        </div>
      </div>

      <div className="space-y-3 min-w-[130px]">
        {segments.map((seg) => (
          <div key={seg.name} className="flex items-center justify-between gap-4 text-sm">
            <span className="flex items-center gap-2 font-medium text-[#1E3A2C]">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              {seg.name}
            </span>
            <span className="font-bold text-[#063B22]">{seg.percent}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
