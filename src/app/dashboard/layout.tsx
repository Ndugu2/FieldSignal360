import DashboardLayoutShell from "@/components/dashboard/DashboardLayoutShell"

export const instant = false

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardLayoutShell>{children}</DashboardLayoutShell>
}
