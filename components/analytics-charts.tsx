"use client"

import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api"
import { useAuth } from "@/contexts/AuthContext"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

interface AnalyticsChartsProps {
  dateRange: string
  changelogId?: string
}

export function AnalyticsCharts({ dateRange, changelogId = 'all' }: AnalyticsChartsProps) {
  const { user } = useAuth()
  const [changelogData, setChangelogData] = useState([
    { name: "Published", value: 0, color: "#0066ff" },
    { name: "Draft", value: 0, color: "#a78bfa" },
    { name: "Auto-Synced", value: 0, color: "#06b6d4" },
  ])
  const [viewsData, setViewsData] = useState<any[]>([])
  const [totalViews, setTotalViews] = useState(0)
  const [totalEngagement, setTotalEngagement] = useState(0)
  const [loading, setLoading] = useState(true)
  const [viewsLoading, setViewsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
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
        
        setChangelogData([
          { name: "Published", value: data.stats?.published || 0, color: "#0066ff" },
          { name: "Draft", value: draftCount, color: "#a78bfa" },
          { name: "Auto-Synced", value: data.stats?.autoSynced || 0, color: "#06b6d4" },
        ])
      } catch (error) {
        console.error('Failed to fetch chart data:', error)
        // Set default values on error
        setChangelogData([
          { name: "Published", value: 0, color: "#0066ff" },
          { name: "Draft", value: 0, color: "#a78bfa" },
          { name: "Auto-Synced", value: 0, color: "#06b6d4" },
        ])
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [dateRange, changelogId, user])

  useEffect(() => {
    const fetchViewsEngagement = async () => {
      try {
        setViewsLoading(true)
        const data = await apiClient.getViewsEngagement(dateRange, changelogId)
        
        const dataPoints = data.byDay || []
        
        // Parse UTC dates from backend and convert to user's local timezone
        const formattedData = dataPoints.map((day: any, index: number) => {
          // Backend sends ISO timestamp in UTC (e.g., "2024-11-06T00:00:00.000Z")
          const isoTimestamp = day.isoTimestamp || `${day.fullDate}T00:00:00.000Z`
          const utcDate = new Date(isoTimestamp)
          
          // Display in user's local timezone
          const localMonth = utcDate.getUTCMonth() + 1
          const localDay = utcDate.getUTCDate()
          const monthDay = `${localMonth}/${localDay}`
          
          // Create full label for tooltip with day name (in UTC to match data)
          const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
          const dayName = dayNames[utcDate.getUTCDay()]
          const fullLabel = `${dayName} ${localMonth}/${localDay}`
          
          return {
            date: monthDay, // Simple format for X-axis: "11/1"
            fullLabel: fullLabel, // Formatted for tooltip: "Thu 11/1" 
            utcDate: isoTimestamp, // Keep ISO timestamp for reference
            views: Number(day.views) || 0,
            engagement: Number(day.engagement) || 0
          }
        })
        setViewsData(formattedData)
        setTotalViews(data.totalViews || 0)
        setTotalEngagement(data.totalEngagement || 0)
      } catch (error) {
        console.error('Failed to fetch views/engagement data:', error)
        // Set empty data on error
        setViewsData([])
        setTotalViews(0)
        setTotalEngagement(0)
      } finally {
        setViewsLoading(false)
      }
    }
    fetchViewsEngagement()
  }, [dateRange, changelogId])
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Views & Engagement Chart */}
      <div className="lg:col-span-2 bg-white rounded-lg border border-blue-100/20 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Views & Engagement</h3>
            <p className="text-xs text-gray-500 mt-1">All times shown in UTC</p>
          </div>
          {!viewsLoading && viewsData.length > 0 && (
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                <div>
                  <p className="text-xs text-gray-500">Total Views</p>
                  <p className="text-lg font-bold text-gray-900">{totalViews}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <div>
                  <p className="text-xs text-gray-500">Total Engagement</p>
                  <p className="text-lg font-bold text-gray-900">{totalEngagement}</p>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {viewsLoading ? (
          <div className="flex items-center justify-center h-[300px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : viewsData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-gray-500">
            <p className="text-sm mb-2">No analytics data yet</p>
            <p className="text-xs text-gray-400">Views will appear as users visit your changelogs</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={viewsData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                stroke="#9ca3af"
                style={{ fontSize: '10px' }}
                angle={viewsData.length > 10 ? -45 : 0}
                textAnchor={viewsData.length > 10 ? "end" : "middle"}
                height={viewsData.length > 10 ? 70 : 30}
                interval={
                  viewsData.length > 30 ? Math.floor(viewsData.length / 8) : 
                  viewsData.length > 20 ? Math.floor(viewsData.length / 10) :
                  viewsData.length > 14 ? 2 :
                  viewsData.length > 10 ? 1 : 
                  0
                }
                tick={{ fontSize: 10 }}
              />
              <YAxis 
                stroke="#9ca3af"
                style={{ fontSize: '12px' }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                }}
                labelStyle={{ fontWeight: 600, marginBottom: '4px' }}
                formatter={(value: any, name: string, props: any) => {
                  return [value, name]
                }}
                labelFormatter={(label: string, payload: any) => {
                  // Show the full label in tooltip
                  return payload?.[0]?.payload?.fullLabel || label
                }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: '10px' }}
                iconType="line"
              />
              <Line 
                type="monotone" 
                dataKey="views" 
                stroke="#0066ff" 
                strokeWidth={viewsData.length > 30 ? 2 : 3} 
                dot={viewsData.length > 30 ? false : { fill: "#0066ff", r: 4, strokeWidth: 2, stroke: "#fff" }} 
                activeDot={{ r: 6 }}
                name="Views" 
              />
              <Line
                type="monotone"
                dataKey="engagement"
                stroke="#a78bfa"
                strokeWidth={viewsData.length > 30 ? 2 : 3}
                dot={viewsData.length > 30 ? false : { fill: "#a78bfa", r: 4, strokeWidth: 2, stroke: "#fff" }}
                activeDot={{ r: 6 }}
                name="Engagement"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Changelog Status Distribution */}
      <div className="bg-white rounded-lg border border-blue-100/20 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-4">Changelog Status</h3>
        {loading ? (
          <div className="flex items-center justify-center h-[300px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            <div className="relative">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={changelogData.filter(item => item.value > 0)}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={false}
                    outerRadius={90}
                    innerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {changelogData.filter(item => item.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any, name: any) => [value, 'Count']}
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      padding: "8px 12px"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Center Stats */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">
                    {changelogData.reduce((sum, item) => sum + item.value, 0)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1 uppercase tracking-wide">
                    Total
                  </p>
                </div>
              </div>
            </div>
            
            {/* Custom Legend with Summary */}
            <div className="mt-3 space-y-2 px-2">
              {changelogData.map((entry, index) => {
                const total = changelogData.reduce((sum, item) => sum + item.value, 0);
                const percent = total > 0 ? ((entry.value / total) * 100).toFixed(1) : '0';
                return (
                  <div key={index} className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full flex-shrink-0" 
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="text-sm text-gray-700">{entry.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500">{percent}%</span>
                      <span className="text-sm font-semibold text-gray-900 min-w-[24px] text-right">{entry.value}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Changelog Creation Trend */}
      <div className="lg:col-span-3 bg-white rounded-lg border border-blue-100/20 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-4">Changelog Creation Trend</h3>
        {viewsLoading ? (
          <div className="flex items-center justify-center h-[300px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : viewsData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-gray-500">
            <p className="text-sm mb-2">No data available</p>
            <p className="text-xs text-gray-400">Create changelogs to see trends</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={viewsData} margin={{ top: 5, right: 20, left: 0, bottom: viewsData.length > 10 ? 70 : 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                stroke="#9ca3af"
                style={{ fontSize: '10px' }}
                angle={viewsData.length > 10 ? -45 : 0}
                textAnchor={viewsData.length > 10 ? "end" : "middle"}
                height={viewsData.length > 10 ? 70 : 30}
                interval={
                  viewsData.length > 30 ? Math.floor(viewsData.length / 8) : 
                  viewsData.length > 20 ? Math.floor(viewsData.length / 10) :
                  viewsData.length > 14 ? 2 :
                  viewsData.length > 10 ? 1 : 
                  0
                }
                tick={{ fontSize: 10 }}
              />
              <YAxis 
                stroke="#9ca3af" 
                style={{ fontSize: '12px' }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                }}
                labelStyle={{ fontWeight: 600, marginBottom: '4px' }}
                formatter={(value: any, name: string, props: any) => {
                  return [value, name]
                }}
                labelFormatter={(label: string, payload: any) => {
                  // Show the full label in tooltip
                  return payload?.[0]?.payload?.fullLabel || label
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '10px' }} />
              <Bar dataKey="views" fill="#0066ff" radius={[8, 8, 0, 0]} name="Views" />
              <Bar dataKey="engagement" fill="#a78bfa" radius={[8, 8, 0, 0]} name="Engagement" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
