import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardMain } from "@/components/dashboard-main"
import { ProtectedRoute } from "@/components/ProtectedRoute"

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col lg:flex-row min-h-screen bg-white">
        <DashboardSidebar />
        <DashboardMain />
      </div>
    </ProtectedRoute>
  )
}
