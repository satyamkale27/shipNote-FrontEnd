"use client"

import { Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { apiClient } from "@/lib/api"

interface AnalyticsFiltersProps {
  dateRange: string
  setDateRange: (value: string) => void
  changelogId: string
  setChangelogId: (value: string) => void
}

interface Changelog {
  _id: string
  version: string
  title: string
}

export function AnalyticsFilters({ dateRange, setDateRange, changelogId, setChangelogId }: AnalyticsFiltersProps) {
  const [changelogs, setChangelogs] = useState<Changelog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchChangelogs = async () => {
      try {
        setLoading(true)
        setError(null)
        console.log('Fetching changelogs for filter...')
        const result = await apiClient.getAllUserChangelogs()
        console.log('API response:', result)
        
        // Extract changelogs from the response with null checks
        const allChangelogs = (result.changelogs || [])
          .filter((c: any) => c._id && c.version) // Only include changelogs with ID and version
          .map((c: any) => ({
            _id: c._id,
            version: c.version,
            title: c.title || 'Untitled'
          }))
        
        console.log('Processed changelogs for filter:', allChangelogs.length, 'changelogs')
        setChangelogs(allChangelogs)
        
        if (allChangelogs.length === 0) {
          console.warn('No changelogs found. User may not have created any changelogs yet.')
        }
      } catch (error: any) {
        console.error('Failed to fetch changelogs for filter:', error)
        console.error('Error details:', error?.response || error?.message)
        setError('Failed to load changelogs')
        setChangelogs([])
      } finally {
        setLoading(false)
      }
    }

    fetchChangelogs()
  }, [])
  return (
    <div className="bg-white rounded-lg border border-blue-100/20 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-foreground">Filters</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Date Range Filter */}
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-2">Date Range</label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="w-full px-3 py-2 border border-blue-100/20 rounded-lg bg-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
            <option value="1year">Last Year</option>
          </select>
        </div>

        {/* Changelog Filter */}
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-2">Changelog</label>
          <select
            value={changelogId}
            onChange={(e) => setChangelogId(e.target.value)}
            disabled={loading}
            className="w-full px-3 py-2 border border-blue-100/20 rounded-lg bg-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            title={error ? error : changelogs.length === 0 && !loading ? 'Create a changelog first' : ''}
          >
            <option value="all">All Changelogs</option>
            {loading ? (
              <option disabled>Loading changelogs...</option>
            ) : error ? (
              <option disabled>{error}</option>
            ) : changelogs.length > 0 ? (
              changelogs.map((changelog) => {
                const title = changelog.title || 'Untitled'
                const displayTitle = title.length > 30 ? title.substring(0, 30) + '...' : title
                return (
                  <option key={changelog._id} value={changelog._id}>
                    {changelog.version} - {displayTitle}
                  </option>
                )
              })
            ) : (
              <option disabled>No changelogs yet - create one first</option>
            )}
          </select>
        </div>

        {/* Reset Button */}
        <div className="flex items-end">
          <Button
            onClick={() => {
              setDateRange("7days")
              setChangelogId("all")
            }}
            variant="outline"
            className="w-full border-blue-100/20 text-blue-600 hover:bg-blue-50"
          >
            Reset Filters
          </Button>
        </div>
      </div>
    </div>
  )
}
