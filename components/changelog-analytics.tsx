"use client"

import { useState, useEffect } from "react"
import { Eye, TrendingUp, BarChart3, Calendar } from "lucide-react"
import { apiClient } from "@/lib/api"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

interface ChangelogAnalyticsProps {
  changelogId: string
}

export function ChangelogAnalytics({ changelogId }: ChangelogAnalyticsProps) {
  const [stats, setStats] = useState({
    totalViews: 0,
    totalEngagement: 0,
    byDay: []
  })
  const [dateRange, setDateRange] = useState("30days")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await apiClient.getChangelogAnalytics(changelogId, dateRange)
        setStats(data)
      } catch (err) {
        console.error('Failed to fetch changelog analytics:', err)
        setError('Failed to load analytics')
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [changelogId, dateRange])

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Analytics</h3>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return null // Hide on error, don't break the page
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Analytics</h3>
        </div>
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="px-3 py-1.5 text-xs border border-blue-200 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="7days">Last 7 Days</option>
          <option value="30days">Last 30 Days</option>
          <option value="90days">Last 90 Days</option>
          <option value="all">All Time</option>
        </select>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="w-4 h-4 text-blue-600" />
            <span className="text-xs text-gray-600 font-medium">Total Views</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalViews}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-purple-100">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <span className="text-xs text-gray-600 font-medium">Engagement</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalEngagement}</p>
        </div>
      </div>

      {/* Chart */}
      {stats.byDay && stats.byDay.length > 0 ? (
        <div className="bg-white rounded-lg p-4 border border-blue-100">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={stats.byDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                stroke="#9ca3af" 
                style={{ fontSize: '10px' }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis stroke="#9ca3af" style={{ fontSize: '10px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  fontSize: "12px"
                }}
              />
              <Line 
                type="monotone" 
                dataKey="views" 
                stroke="#0066ff" 
                strokeWidth={2} 
                dot={{ fill: "#0066ff", r: 3 }} 
                name="Views"
              />
              <Line
                type="monotone"
                dataKey="engagement"
                stroke="#a78bfa"
                strokeWidth={2}
                dot={{ fill: "#a78bfa", r: 3 }}
                name="Engagement"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="bg-white rounded-lg p-6 border border-blue-100 text-center">
          <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-500">No data for this period</p>
          <p className="text-xs text-gray-400 mt-1">Analytics will appear as users view this changelog</p>
        </div>
      )}
    </div>
  )
}

