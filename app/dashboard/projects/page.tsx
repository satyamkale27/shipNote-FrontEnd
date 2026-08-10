import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { ProjectsList } from "@/components/projects-list"
import { ProtectedRoute } from "@/components/ProtectedRoute"

export default function ProjectsPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col lg:flex-row min-h-screen bg-white">
        <DashboardSidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
            <ProjectsList />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
