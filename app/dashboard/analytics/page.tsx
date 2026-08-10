"use client"

import { useState } from "react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { AnalyticsFilters } from "@/components/analytics-filters"
import { AnalyticsStats } from "@/components/analytics-stats"
import { AnalyticsCharts } from "@/components/analytics-charts"
import { ProtectedRoute } from "@/components/ProtectedRoute"

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("7days")
  const [changelogId, setChangelogId] = useState("all")

  return (
    <ProtectedRoute>
      <div className="flex flex-col lg:flex-row min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <DashboardSidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
            {/* Header */}
            <div className="mb-6 sm:mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Analytics</h1>
              <p className="text-sm sm:text-base text-muted-foreground">Track your changelog performance and engagement metrics</p>
            </div>

            {/* Filters */}
            <div className="mb-8">
              <AnalyticsFilters 
                dateRange={dateRange}
                setDateRange={setDateRange}
                changelogId={changelogId}
                setChangelogId={setChangelogId}
              />
            </div>

            {/* Stats Cards */}
            <div className="mb-8">
              <AnalyticsStats dateRange={dateRange} changelogId={changelogId} />
            </div>

            {/* Charts */}
            <div>
              <AnalyticsCharts dateRange={dateRange} changelogId={changelogId} />
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
