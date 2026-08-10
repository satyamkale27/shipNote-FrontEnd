import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { ProjectSettings } from "@/components/project-settings"
import { ProtectedRoute } from "@/components/ProtectedRoute"

interface ProjectPageProps {
  params: {
    id: string
  }
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <ProtectedRoute>
      <div className="flex flex-col lg:flex-row min-h-screen bg-white">
        <DashboardSidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
            <ProjectSettings projectId={params.id} />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
