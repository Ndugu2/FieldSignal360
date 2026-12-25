"use client"

import { useState } from "react"

interface RegionPin {
  name: string
  farmers: string
  projects: number
  x: number
  y: number
}

const REGIONS: RegionPin[] = [
  { name: "Gulu", farmers: "1,120", projects: 18, x: 118, y: 66 },
  { name: "Lira", farmers: "980", projects: 15, x: 148, y: 92 },
  { name: "Mbale", farmers: "1,540", projects: 24, x: 192, y: 138 },
  { name: "Jinja", farmers: "1,380", projects: 22, x: 158, y: 162 },
  { name: "Kampala", farmers: "2,150", projects: 26, x: 126, y: 174 },
  { name: "Mbarara", farmers: "1,080", projects: 15, x: 76, y: 198 },
]

export function UgandaMap() {
  const [selected, setSelected] = useState<RegionPin>(REGIONS[4])

  return (
    <div className="relative bg-[#F3FAF5] rounded-2xl border border-[#DCEAE0] p-4 flex flex-col items-center justify-center">
      <svg viewBox="0 0 250 250" className="w-full max-w-[230px] h-auto">
        {/* Stylized recognizable Uganda outline */}
        <path
          d="M95 28 L138 22 L176 34 L196 58 L204 92 L212 126 L202 152 L182 174 L148 186 L124 206 L94 218 L58 216 L40 198 L44 170 L56 142 L68 112 L78 82 L82 52 Z"
          fill="#C2EDD0"
          stroke="#4BA871"
          strokeWidth="2.5"
          strokeLinejoin="round"
          className="uganda-map-outline"
        />
        {/* Subtle Lake Victoria shape */}
        <path
          d="M126 184 C146 182, 166 184, 178 198 C164 210, 138 212, 122 204 Z"
          fill="#99D8C9"
          fillOpacity="0.65"
          className="uganda-lake"
        />

        {/* Regional pins */}
        {REGIONS.map((pin) => {
          const isSelected = selected.name === pin.name
          return (
            <g
              key={pin.name}
              className="cursor-pointer"
              onClick={() => setSelected(pin)}
              onMouseEnter={() => setSelected(pin)}
            >
              {isSelected && (
                <circle
                  cx={pin.x}
                  cy={pin.y}
                  r="14"
                  fill="#118A44"
                  fillOpacity="0.22"
                />
              )}
              <circle
                cx={pin.x}
                cy={pin.y}
                r={isSelected ? 7 : 5.5}
                fill={isSelected ? "#063B22" : "#118A44"}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                x={pin.x}
                y={pin.y - 10}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill="#063B22"
                className="uganda-map-pin-label"
              >
                {pin.name}
              </text>
            </g>
          )
        })}
      </svg>

      {/* Active region pill */}
      <div className="mt-2 w-full bg-white rounded-xl border border-[#E2EBE5] px-3.5 py-2 flex items-center justify-between text-xs shadow-sm">
        <div>
          <span className="font-bold text-[#063B22]">{selected.name} Region</span>
          <span className="text-[#5A7265] ml-2">{selected.projects} active projects</span>
        </div>
        <span className="font-bold text-[#118A44]">{selected.farmers} farmers</span>
      </div>
    </div>
  )
}
