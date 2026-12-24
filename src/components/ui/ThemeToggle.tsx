"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "@/contexts/ThemeContext"
import { cn } from "@/lib/utils"

interface ThemeToggleProps {
  className?: string
  showLabel?: boolean
}

export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === "dark"

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl border transition-colors cursor-pointer",
        showLabel ? "px-3.5 py-2 text-xs font-semibold" : "w-9 h-9",
        "border-[#D4E2D9] bg-white text-[#0B2E1E] hover:bg-[#E6F5EC]",
        "dark:border-[#244535] dark:bg-[#13261D] dark:text-[#D9F2E4] dark:hover:bg-[#1A3528]",
        className
      )}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-amber-300 shrink-0" />
          {showLabel && <span>Light</span>}
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-[#0E7A3D] shrink-0" />
          {showLabel && <span>Dark</span>}
        </>
      )}
    </button>
  )
}
