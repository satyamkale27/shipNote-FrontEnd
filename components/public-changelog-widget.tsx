"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  RefreshCw, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Star, 
  Bug, 
  AlertTriangle,
  ExternalLink,
  Loader2
} from "lucide-react"
import { apiClient } from "@/lib/api"
import ReactMarkdown from 'react-markdown'

interface PublicChangelogWidgetProps {
  projectSlug: string
  showLatestOnly?: boolean
  maxItems?: number
  className?: string
}

interface ChangelogData {
  project: {
    name: string
    slug: string
  }
  version: string
  releaseDate: string
  highlights: string[]
  totalChanges: number
}

interface UnreadChangelogsData {
  project: {
    name: string
    slug: string
  }
  changelogs: Array<{
    version: string
    releaseDate: string
    highlights: string[]
    totalChanges: number
  }>
  count: number
}

interface ChangelogStats {
  project: {
    name: string
    slug: string
  }
  stats: {
    totalReleases: number
    latestVersion: string | null
    latestReleaseDate: string | null
    totalFeatures: number
    totalBugFixes: number
    totalBreakingChanges: number
  }
}

type LoadingState = 'idle' | 'loading' | 'success' | 'error'
type ErrorType = 'not_found' | 'network' | 'server' | 'unknown'

export function PublicChangelogWidget({ 
  projectSlug, 
  showLatestOnly = false, 
  maxItems = 5,
  className = ""
}: PublicChangelogWidgetProps) {
  const [loadingState, setLoadingState] = useState<LoadingState>('idle')
  const [error, setError] = useState<{ type: ErrorType; message: string } | null>(null)
  const [latestChangelog, setLatestChangelog] = useState<ChangelogData | null>(null)
  const [unreadChangelogs, setUnreadChangelogs] = useState<UnreadChangelogsData | null>(null)
  const [stats, setStats] = useState<ChangelogStats | null>(null)
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null)

  const loadLatestChangelog = async () => {
    try {
      setLoadingState('loading')
      setError(null)
      
      const data = await apiClient.getLatestChangelog(projectSlug)
      setLatestChangelog(data)
      setLoadingState('success')
      setLastRefresh(new Date())
    } catch (err: any) {
      console.error('Error loading latest changelog:', err)
      
      let errorType: ErrorType = 'unknown'
      let errorMessage = 'Failed to load changelog'
      
      if (err.response?.status === 404) {
        errorType = 'not_found'
        errorMessage = 'No published changelogs found for this project'
      } else if (err.code === 'NETWORK_ERROR' || !err.response) {
        errorType = 'network'
        errorMessage = 'Unable to connect to the server. Please check your connection.'
      } else if (err.response?.status >= 500) {
        errorType = 'server'
        errorMessage = 'Server error. Please try again later.'
      }
      
      setError({ type: errorType, message: errorMessage })
      setLoadingState('error')
    }
  }

  const loadUnreadChangelogs = async () => {
    try {
      setLoadingState('loading')
      setError(null)
      
      const data = await apiClient.getUnreadChangelogs(projectSlug)
      setUnreadChangelogs(data)
      setLoadingState('success')
      setLastRefresh(new Date())
    } catch (err: any) {
      console.error('Error loading unread changelogs:', err)
      
      let errorType: ErrorType = 'unknown'
      let errorMessage = 'Failed to load changelogs'
      
      if (err.response?.status === 404) {
        errorType = 'not_found'
        errorMessage = 'No published changelogs found for this project'
      } else if (err.code === 'NETWORK_ERROR' || !err.response) {
        errorType = 'network'
        errorMessage = 'Unable to connect to the server. Please check your connection.'
      } else if (err.response?.status >= 500) {
        errorType = 'server'
        errorMessage = 'Server error. Please try again later.'
      }
      
      setError({ type: errorType, message: errorMessage })
      setLoadingState('error')
    }
  }

  const loadStats = async () => {
    try {
      const data = await apiClient.getChangelogStats(projectSlug)
      setStats(data)
    } catch (err: any) {
      console.error('Error loading stats:', err)
      // Stats are optional, don't show error for this
    }
  }

  const handleRefresh = () => {
    if (showLatestOnly) {
      loadLatestChangelog()
    } else {
      loadUnreadChangelogs()
    }
    loadStats()
  }

  useEffect(() => {
    handleRefresh()
  }, [projectSlug, showLatestOnly])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getErrorIcon = (errorType: ErrorType) => {
    return <AlertCircle className="w-5 h-5 text-red-600" />
  }

  const getErrorColor = (errorType: ErrorType) => {
    return 'bg-red-50 border-red-200 text-red-800'
  }

  if (loadingState === 'loading' && !latestChangelog && !unreadChangelogs) {
    return (
      <Card className={`p-6 ${className}`}>
        <div className="flex items-center justify-center space-x-3">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          <span className="text-gray-600 font-medium">Loading changelog...</span>
        </div>
      </Card>
    )
  }

  if (loadingState === 'error' && error) {
    return (
      <Card className={`p-6 ${className}`}>
        <div className={`rounded-lg border p-4 ${getErrorColor(error.type)}`}>
          <div className="flex items-start space-x-3">
            {getErrorIcon(error.type)}
            <div className="flex-1">
              <h3 className="font-semibold text-red-800 mb-1">
                {error.type === 'not_found' ? 'No Changelogs Available' : 'Error Loading Changelog'}
              </h3>
              <p className="text-sm text-red-600 mb-3">{error.message}</p>
              <Button
                onClick={handleRefresh}
                variant="outline"
                size="sm"
                className="bg-white hover:bg-gray-50 border-red-200 text-red-600 hover:text-red-700"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </div>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className={`p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {showLatestOnly ? 'Latest Release' : 'Recent Updates'}
          </h2>
          {latestChangelog && (
            <p className="text-sm text-gray-600 mt-1">
              {latestChangelog.project.name}
            </p>
          )}
          {unreadChangelogs && (
            <p className="text-sm text-gray-600 mt-1">
              {unreadChangelogs.project.name}
            </p>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {loadingState === 'success' && lastRefresh && (
            <div className="flex items-center space-x-1 text-xs text-gray-500">
              <CheckCircle className="w-3 h-3 text-green-500" />
              <span>Updated {lastRefresh.toLocaleTimeString()}</span>
            </div>
          )}
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            disabled={loadingState === 'loading'}
            className="bg-white hover:bg-gray-50"
          >
            {loadingState === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.stats.totalReleases}</div>
            <div className="text-xs text-blue-600">Total Releases</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.stats.totalFeatures}</div>
            <div className="text-xs text-green-600">Features</div>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">{stats.stats.totalBugFixes}</div>
            <div className="text-xs text-orange-600">Bug Fixes</div>
          </div>
          <div className="text-center p-3 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{stats.stats.totalBreakingChanges}</div>
            <div className="text-xs text-red-600">Breaking</div>
          </div>
        </div>
      )}

      {/* Content */}
      {showLatestOnly && latestChangelog ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                {latestChangelog.version}
              </Badge>
              <div className="flex items-center space-x-1 text-sm text-gray-500">
                <Clock className="w-4 h-4" />
                <span>{formatDate(latestChangelog.releaseDate)}</span>
              </div>
            </div>
            <div className="text-sm text-gray-500">
              {latestChangelog.totalChanges} changes
            </div>
          </div>
          
          <div className="space-y-2">
            {latestChangelog.highlights.map((highlight, index) => (
              <div key={index} className="flex items-start space-x-2 text-sm">
                <Star className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">{highlight}</span>
              </div>
            ))}
          </div>
        </div>
      ) : unreadChangelogs && unreadChangelogs.changelogs.length > 0 ? (
        <div className="space-y-4">
          {unreadChangelogs.changelogs.slice(0, maxItems).map((changelog, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    {changelog.version}
                  </Badge>
                  <div className="flex items-center space-x-1 text-sm text-gray-500">
                    <Clock className="w-4 h-4" />
                    <span>{formatDate(changelog.releaseDate)}</span>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {changelog.totalChanges} changes
                </div>
              </div>
              
              <div className="space-y-2">
                {changelog.highlights.slice(0, 3).map((highlight, highlightIndex) => (
                  <div key={highlightIndex} className="flex items-start space-x-2 text-sm">
                    <Star className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{highlight}</span>
                  </div>
                ))}
                {changelog.highlights.length > 3 && (
                  <div className="text-xs text-gray-500 mt-2">
                    +{changelog.highlights.length - 3} more changes
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {unreadChangelogs.changelogs.length > maxItems && (
            <div className="text-center pt-4">
              <Button variant="outline" size="sm" className="bg-white hover:bg-gray-50">
                <ExternalLink className="w-4 h-4 mr-2" />
                View All {unreadChangelogs.count} Changelogs
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-gray-500 mb-2">No changelogs available</div>
          <Button onClick={handleRefresh} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      )}
    </Card>
  )
}
