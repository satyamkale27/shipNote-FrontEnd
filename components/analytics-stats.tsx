"use client"

import { TrendingUp, Eye, FileText, Zap } from "lucide-react"
import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api"
import { useAuth } from "@/contexts/AuthContext"

interface AnalyticsStatsProps {
  dateRange: string
  changelogId?: string
}

export function AnalyticsStats({ dateRange, changelogId = 'all' }: AnalyticsStatsProps) {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    autoSynced: 0
  })
  const [changes, setChanges] = useState({
    published: "+0%",
    draft: "+0%",
    autoSynced: "+0%"
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await apiClient.getAnalytics(dateRange, changelogId)
        
        // Get draft count from localStorage (user-specific)
        let draftCount = 0
        if (user?.email) {
          try {
            const draftsKey = `changelog-drafts-${user.email}`
            const draftsString = localStorage.getItem(draftsKey)
            if (draftsString) {
              const drafts = JSON.parse(draftsString)
              draftCount = Array.isArray(drafts) ? drafts.length : 0
            }
          } catch (localStorageError) {
            console.error('Failed to read drafts from localStorage:', localStorageError)
          }
        }
        
        // Combine backend data with localStorage draft count
        setStats({
          total: data.stats?.total || 0,
          published: data.stats?.published || 0,
          draft: draftCount,
          autoSynced: data.stats?.autoSynced || 0
        })
        
        // Set changes with defaults if not provided
        setChanges({
          published: data.changes?.published || "+0%",
          draft: data.changes?.draft || "+0%",
          autoSynced: data.changes?.autoSynced || "+0%"
        })
      } catch (err) {
        console.error('Failed to fetch analytics:', err)
        setError('Failed to load analytics data')
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [dateRange, changelogId, user])

  const statsDisplay = [
    {
      label: "Published",
      value: loading ? "..." : stats.published.toString(),
      change: changes.published,
      icon: FileText,
      color: "blue",
      showChange: true,
    },
    {
      label: "Draft (Local)",
      value: loading ? "..." : stats.draft.toString(),
      change: "+0%",
      icon: Eye,
      color: "purple",
      showChange: false, // Drafts are in localStorage, no historical comparison
    },
    {
      label: "Auto-Synced",
      value: loading ? "..." : stats.autoSynced.toString(),
      change: changes.autoSynced,
      icon: Zap,
      color: "indigo",
      showChange: true,
    },
    {
      label: "Total Changelogs",
      value: loading ? "..." : stats.total.toString(),
      change: "+0%",
      icon: TrendingUp,
      color: "cyan",
      showChange: false,
    },
  ]

  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    indigo: "bg-indigo-50 text-indigo-600",
    cyan: "bg-cyan-50 text-cyan-600",
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <p className="text-red-700 font-medium">{error}</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statsDisplay.map((stat) => {
        const Icon = stat.icon
        const changeValue = parseFloat(stat.change)
        const isPositive = changeValue >= 0
        const changeColor = isPositive ? "text-green-600" : "text-red-600"
        
        return (
          <div
            key={stat.label}
            className="bg-white rounded-lg border border-blue-100/20 p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-lg ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                <Icon className="w-5 h-5" />
              </div>
              {stat.showChange ? (
                <span className={`text-sm font-medium ${changeColor}`}>{stat.change}</span>
              ) : (
                <span className="text-sm font-medium text-gray-400">—</span>
              )}
            </div>
            <p className="text-muted-foreground text-sm mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
          </div>
        )
      })}
    </div>
  )
}
