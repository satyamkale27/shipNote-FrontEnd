import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { ApiKeysSection } from "@/components/api-keys-section"
import { AccountInformationSection } from "@/components/account-information-section"
import { CloseAccountSection } from "@/components/close-account-section"
import { ProtectedRoute } from "@/components/ProtectedRoute"

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col lg:flex-row min-h-screen bg-white">
        <DashboardSidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto pt-16 lg:pt-8">
            {/* Page Header */}
            <div className="mb-6 sm:mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Settings</h1>
              <p className="text-sm sm:text-base text-muted-foreground mt-2">Manage your account, API keys, and preferences</p>
            </div>

            {/* Settings Sections */}
            <div className="space-y-8 sm:space-y-12">
              {/* Account Information */}
              <section className="pb-8 border-b border-blue-100/30">
                <AccountInformationSection />
              </section>

              {/* API Keys */}
              <section className="pb-8 border-b border-blue-100/30">
                <ApiKeysSection />
              </section>

              {/* Close Account */}
              <section>
                <CloseAccountSection />
              </section>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
