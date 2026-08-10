import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { NewProjectForm } from "@/components/new-project-form"
import { ProtectedRoute } from "@/components/ProtectedRoute"

export default function NewProjectPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col lg:flex-row min-h-screen bg-white">
        <DashboardSidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
            <NewProjectForm />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
