"use client"

import React, { createContext, useContext, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

interface ThemeContextType {
  theme: Theme
  toggleTheme: () => void
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light')

  const applyTheme = (next: Theme) => {
    const root = document.documentElement
    if (next === 'dark') {
      root.classList.add('dark')
      root.setAttribute('data-theme', 'dark')
      root.style.colorScheme = 'dark'
    } else {
      root.classList.remove('dark')
      root.setAttribute('data-theme', 'light')
      root.style.colorScheme = 'light'
    }
  }

  useEffect(() => {
    let saved: Theme | null = null
    let prefersDark = false
    try {
      saved = localStorage.getItem('fs360-theme') as Theme | null
      prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
    } catch {
      // default to light
    }
    queueMicrotask(() => {
      const initial: Theme =
        saved === 'dark' || saved === 'light' ? saved : prefersDark ? 'dark' : 'light'
      setThemeState(initial)
      applyTheme(initial)
    })
  }, [])

  const setTheme = (next: Theme) => {
    setThemeState(next)
    applyTheme(next)
    try {
      localStorage.setItem('fs360-theme', next)
    } catch {
      // ignore storage errors
    }
  }

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
