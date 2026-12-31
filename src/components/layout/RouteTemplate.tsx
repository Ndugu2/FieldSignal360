"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"

let routeHasMounted = false

export default function RouteTemplate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [isInitialRoute] = useState(() => !routeHasMounted)

  useEffect(() => {
    routeHasMounted = true
  }, [])

  return (
    <>
      {!isInitialRoute && (
        <div key={`route-wipe-${pathname}`} className="route-wipe" aria-hidden="true" />
      )}
      <div
        key={`route-screen-${pathname}`}
        className={isInitialRoute ? "route-screen" : "route-screen route-screen-enter"}
      >
        {children}
      </div>
    </>
  )
}
