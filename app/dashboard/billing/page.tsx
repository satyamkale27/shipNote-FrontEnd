"use client"

import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { CurrentPlanSection } from "@/components/current-plan-section"
import { ProtectedRoute } from "@/components/ProtectedRoute"

export default function BillingPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col lg:flex-row min-h-screen bg-white">
        <DashboardSidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto pt-16 lg:pt-8">
            {/* Header */}
            <div className="mb-6 sm:mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Billing & Subscription</h1>
              <p className="text-sm sm:text-base text-muted-foreground">Manage your subscription, view invoices, and update payment methods</p>
            </div>

            {/* Current Plan Section */}
            <div>
              <CurrentPlanSection />
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
