"use client"

import { useState } from "react"

// Smooth area + line chart for Farmer Dashboard (Screen 3)
export function SalesTrendChart() {
  const data = [
    { month: "Jan", value: 1.4, label: "UGX 1.4M" },
    { month: "Feb", value: 1.9, label: "UGX 1.9M" },
    { month: "Mar", value: 2.3, label: "UGX 2.3M" },
    { month: "Apr", value: 2.8, label: "UGX 2.8M" },
    { month: "May", value: 3.5, label: "UGX 3.5M" },
    { month: "Jun", value: 4.8, label: "UGX 4.8M" },
  ]

  const [hovered, setHovered] = useState<number>(5)

  const width = 520
  const height = 220
  const padLeft = 42
  const padRight = 22
  const padTop = 34
  const padBottom = 34
  const maxVal = 5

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
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto min-w-[340px]"
        role="img"
        aria-label="Monthly farm sales trend from January UGX 1.4M to June UGX 4.8M"
      >
        <defs>
          <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16A34A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#16A34A" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Grid lines & Y-axis */}
        {[0, 1, 2, 3, 4, 5].map((tick) => {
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
            role="button"
            tabIndex={0}
            aria-label={`${p.month}: ${p.label}`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setHovered(i)
            }}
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
          <g
            transform={`translate(${Math.min(Math.max(activePoint.x - 42, padLeft), width - 102)}, ${Math.max(activePoint.y - 34, 4)})`}
          >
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

export interface PriceSeriesDef {
  name: string
  color: string
  values: Record<string, number[]>
}

export const CROP_PRICE_SERIES: PriceSeriesDef[] = [
  {
    name: "Maize",
    color: "#118A44",
    values: {
      "Last 3 Months": [1260, 1360, 1450],
      "Last 6 Months": [1100, 1180, 1250, 1310, 1390, 1450],
      "Last 12 Months": [1050, 1140, 1220, 1300, 1380, 1450],
    },
  },
  {
    name: "Beans",
    color: "#2563EB",
    values: {
      "Last 3 Months": [1720, 1790, 1850],
      "Last 6 Months": [1450, 1550, 1620, 1700, 1780, 1850],
      "Last 12 Months": [1380, 1490, 1580, 1680, 1770, 1850],
    },
  },
  {
    name: "Groundnuts",
    color: "#D97706",
    values: {
      "Last 3 Months": [3450, 3620, 3800],
      "Last 6 Months": [3100, 3250, 3380, 3520, 3680, 3800],
      "Last 12 Months": [2950, 3150, 3300, 3480, 3650, 3800],
    },
  },
  {
    name: "Rice",
    color: "#0D9488",
    values: {
      "Last 3 Months": [2980, 3100, 3200],
      "Last 6 Months": [2750, 2850, 2940, 3020, 3120, 3200],
      "Last 12 Months": [2650, 2780, 2890, 3000, 3110, 3200],
    },
  },
  {
    name: "Coffee",
    color: "#DC2626",
    values: {
      "Last 3 Months": [8700, 9100, 9500],
      "Last 6 Months": [7600, 8000, 8450, 8800, 9200, 9500],
      "Last 12 Months": [7200, 7700, 8100, 8600, 9050, 9500],
    },
  },
]

// Multi-series line chart for Market Intelligence (Screen 7) with dynamic Y-axis
export function CropPriceTrendsChart({
  period,
  visibleSeries,
}: {
  period: string
  visibleSeries?: string[]
}) {
  const months =
    period === "Last 3 Months"
      ? ["Oct", "Nov", "Dec"]
      : period === "Last 12 Months"
      ? ["Jan", "Mar", "May", "Jul", "Sep", "Nov"]
      : ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

  const series = CROP_PRICE_SERIES.filter((s) =>
    visibleSeries ? visibleSeries.includes(s.name) : s.name !== "Coffee"
  ).map((s) => ({
    name: s.name,
    color: s.color,
    values: s.values[period] || s.values["Last 6 Months"],
  }))

  const allVals = series.flatMap((s) => s.values)
  const rawMax = allVals.length ? Math.max(...allVals) : 4000
  const rawMin = allVals.length ? Math.min(...allVals) : 0
  const step = rawMax > 5000 ? 2500 : rawMax > 2500 ? 1000 : 500
  const maxVal = Math.ceil((rawMax * 1.1) / step) * step
  const minVal = Math.max(0, Math.floor((rawMin * 0.85) / step) * step)

  const ticks: number[] = []
  for (let v = minVal; v <= maxVal; v += step) {
    ticks.push(v)
  }

  const width = 520
  const height = 240
  const padLeft = 48
  const padRight = 20
  const padTop = 18
  const padBottom = 34

  const innerW = width - padLeft - padRight
  const innerH = height - padTop - padBottom

  const getX = (i: number) =>
    padLeft + (i / Math.max(months.length - 1, 1)) * innerW
  const getY = (v: number) =>
    padTop + innerH - ((v - minVal) / Math.max(maxVal - minVal, 1)) * innerH

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto min-w-[340px]"
        role="img"
        aria-label={`Crop price trends for ${series.map((s) => s.name).join(", ")} over ${period}`}
      >
        {ticks.map((tick) => {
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
                {tick >= 1000 ? `${(tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1)}k` : tick}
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
                  r="4"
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
    { name: "Maize", percent: 34, color: "#118A44" },
    { name: "Beans", percent: 26, color: "#1D4ED8" },
    { name: "Groundnuts", percent: 22, color: "#D97706" },
    { name: "Coffee", percent: 18, color: "#DC2626" },
  ]

  const size = 160
  const strokeWidth = 24
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius

  let cumulativeOffset = 0

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
      <div className="relative w-40 h-40 shrink-0">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full -rotate-90"
          role="img"
          aria-label="Top crops market share: Maize 34%, Beans 26%, Groundnuts 22%, Coffee 18%"
        >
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

      <div className="space-y-2.5 min-w-[140px]">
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
