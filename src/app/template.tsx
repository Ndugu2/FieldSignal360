import { Suspense } from "react"
import RouteTemplate from "@/components/layout/RouteTemplate"

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="route-screen">{children}</div>}>
      <RouteTemplate>{children}</RouteTemplate>
    </Suspense>
  )
}
