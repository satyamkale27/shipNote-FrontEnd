"use client"

import { useState, useEffect } from "react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Edit2, Trash2 } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { MarkdownEditor } from "@/components/markdown-editor"
import { MarkdownRenderer } from "@/components/markdown-renderer"
import { GitHubImportModal } from "@/components/github-import-modal"
import { apiClient, Changelog as ApiChangelog } from "@/lib/api"
import { config } from "@/lib/config"
import { DeleteConfirmModal } from "@/components/delete-confirm-modal"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { analyticsTracker } from "@/lib/analytics-tracker"

interface Changelog {
  id: string
  version: string
  title: string
  content: string
  createdAt: string
  published?: boolean
}

export default function ChangelogDetailPage() {
  const params = useParams()
  const id = params.id as string
  const [changelog, setChangelog] = useState<Changelog | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState("")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [showGitHubModal, setShowGitHubModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [projectSlug, setProjectSlug] = useState<string | null>(null)
  const [projectId, setProjectId] = useState<string | null>(null)

  // Convert backend changelog to display format
  const convertChangelogToDisplay = (apiChangelog: ApiChangelog): Changelog => {
    const formatDate = (dateString: string) => {
      const date = new Date(dateString)
      const now = new Date()
      const diffTime = Math.abs(now.getTime() - date.getTime())
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      
      if (diffDays === 1) return "1 day ago"
      if (diffDays < 7) return `${diffDays} days ago`
      if (diffDays < 14) return "1 week ago"
      if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`
      return `${Math.ceil(diffDays / 30)} months ago`
    }

    // Generate title from title field
    const getTitle = (changelog: ApiChangelog) => {
      console.log('Getting title for changelog:', changelog)
      console.log('Changelog title:', changelog.title)
      console.log('Changelog version:', changelog.version)
      
      // Primary: Use title field if available
      if (changelog.title) {
        console.log('Using title field:', changelog.title)
        return changelog.title
      }
      
      // Secondary: Use version if no title
      if (changelog.version) {
        console.log('Using version as fallback:', changelog.version)
        return changelog.version
      }
      
      // Tertiary: Extract from markdown content
      if (changelog.content) {
        const lines = changelog.content.split('\n')
        console.log('Content lines:', lines)
        
        // Look for the first header (## or #)
        for (const line of lines) {
          const trimmed = line.trim()
          console.log('Checking line:', trimmed)
          if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
            const title = trimmed.replace(/^#+\s*/, '')
            console.log('Found header title:', title)
            return title
          }
        }
        
        // If no header found, look for the first non-empty line
        for (const line of lines) {
          const trimmed = line.trim()
          if (trimmed && !trimmed.startsWith('-') && !trimmed.startsWith('*') && !trimmed.startsWith('1.')) {
            const title = trimmed.length > 50 ? trimmed.substring(0, 50) + '...' : trimmed
            console.log('Found first line title:', title)
            return title
          }
        }
      }
      
      // Fallback to old logic for categorized entries
      const hasBreaking = changelog.categorizedEntries.breaking.length > 0
      const hasFeatures = changelog.categorizedEntries.features.length > 0
      
      if (hasBreaking) return "Major Release - Breaking Changes"
      if (hasFeatures) return "Feature Release"
      console.log('Using fallback title: Bug Fixes and Improvements')
      return "Bug Fixes and Improvements"
    }

    // Generate content from categorized entries
    const generateContent = (changelog: ApiChangelog) => {
      let content = ""
      
      if (changelog.categorizedEntries.features.length > 0) {
        content += "## Features\n"
        changelog.categorizedEntries.features.forEach(feature => {
          content += `- ${feature}\n`
        })
        content += "\n"
      }
      
      if (changelog.categorizedEntries.bugFixes.length > 0) {
        content += "## Bug Fixes\n"
        changelog.categorizedEntries.bugFixes.forEach(fix => {
          content += `- ${fix}\n`
        })
        content += "\n"
      }
      
      if (changelog.categorizedEntries.breaking.length > 0) {
        content += "## Breaking Changes\n"
        changelog.categorizedEntries.breaking.forEach(breaking => {
          content += `- ${breaking}\n`
        })
        content += "\n"
      }
      
      if (changelog.categorizedEntries.documentation.length > 0) {
        content += "## Documentation\n"
        changelog.categorizedEntries.documentation.forEach(doc => {
          content += `- ${doc}\n`
        })
        content += "\n"
      }
      
      if (changelog.categorizedEntries.other.length > 0) {
        content += "## Other\n"
        changelog.categorizedEntries.other.forEach(other => {
          content += `- ${other}\n`
        })
      }
      
      return content.trim()
    }

    return {
      id: apiChangelog._id,
      version: apiChangelog.version,
      title: getTitle(apiChangelog),
      content: apiChangelog.content || generateContent(apiChangelog), // Use raw markdown content if available
      createdAt: formatDate(apiChangelog.createdAt),
      published: apiChangelog.published
    }
  }

  useEffect(() => {
    const loadChangelog = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('Loading changelog with ID:', id)
        
        // Get all user changelogs to find the one with this ID
        const allChangelogsResponse = await apiClient.getAllUserChangelogs()
        console.log('All changelogs response:', allChangelogsResponse)
        
        // Find the changelog with the matching ID
        let foundChangelog = null
        let foundProjectId = null
        
        for (const project of allChangelogsResponse.projects) {
          const changelog = project.changelogs.find(c => c._id === id)
          if (changelog) {
            foundChangelog = changelog
            foundProjectId = project._id
            setProjectSlug(project.slug)
            break
          }
        }
        
        if (!foundChangelog) {
          throw new Error('Changelog not found')
        }
        
        console.log('Found changelog:', foundChangelog)
        console.log('Found project ID:', foundProjectId)
        
        const displayChangelog = convertChangelogToDisplay(foundChangelog)
        setChangelog(displayChangelog)
        setProjectId(foundProjectId)
        
        // Track view event using session-based tracker (prevents double-counting)
        if (foundProjectId) {
          analyticsTracker.trackView(foundProjectId, id)
        }
      } catch (err) {
        console.error('Failed to load changelog:', err)
        
        // Determine user-friendly error message
        let errorMessage = 'Unable to load changelog at this time'
        if (err instanceof Error) {
          if (err.message.includes('401') || err.message.includes('Unauthorized')) {
            errorMessage = 'Please log in to view this changelog'
          } else if (err.message.includes('404') || err.message.includes('not found')) {
            errorMessage = 'Changelog not found'
          } else if (err.message.includes('403') || err.message.includes('Forbidden')) {
            errorMessage = 'You do not have permission to view this changelog'
          } else if (err.message.includes('Network') || err.message.includes('fetch')) {
            errorMessage = 'Unable to connect to the server. Please check your connection.'
          }
        }
        
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    loadChangelog()
  }, [id])

  // Track engagement when user scrolls or spends time on page
  useEffect(() => {
    if (!changelog || !projectId) return

    let scrollTimeout: NodeJS.Timeout | null = null
    
    // Time-based engagement: Track after 10 seconds on page
    const timeEngagementTimeout = setTimeout(() => {
      analyticsTracker.trackEngagement(projectId, id, 'scroll')
    }, 10000) // 10 seconds

    const handleScroll = () => {
      // Debounce scroll events
      if (scrollTimeout) {
        clearTimeout(scrollTimeout)
      }

      scrollTimeout = setTimeout(() => {
        // Track engagement with reasonable threshold: 
        // Scrolled more than 200px OR past 25% of page
        const scrollY = window.scrollY
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight
        const scrollPercentage = scrollableHeight > 0 ? (scrollY / scrollableHeight) * 100 : 0
        
        // Track engagement if user scrolled more than 200px OR past 25% of page
        if (scrollY > 200 || scrollPercentage > 25) {
          analyticsTracker.trackEngagement(projectId, id, 'scroll')
        }
      }, 300) // Debounce by 300ms
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (scrollTimeout) clearTimeout(scrollTimeout)
      clearTimeout(timeEngagementTimeout)
    }
  }, [changelog, id, projectId])

  const handleDelete = async () => {
    setIsDeleting(true)
    setDeleteError(null)
    
    try {
      console.log('Deleting changelog with ID:', id)
      
      // Get all user changelogs to find the project ID for this changelog
      const allChangelogsResponse = await apiClient.getAllUserChangelogs()
      
      // Find the project that contains this changelog
      let foundProjectId = null
      for (const project of allChangelogsResponse.projects) {
        const changelog = project.changelogs.find(c => c._id === id)
        if (changelog) {
          foundProjectId = project._id
          break
        }
      }
      
      if (!foundProjectId) {
        throw new Error('Changelog not found')
      }
      
      console.log('Deleting changelog from project:', foundProjectId)
      await apiClient.deleteChangelog(foundProjectId, id)
      window.location.href = "/dashboard/changelogs"
    } catch (err) {
      console.error('Failed to delete changelog:', err)
      
      // Determine user-friendly error message
      let errorMessage = 'Unable to delete changelog at this time'
      if (err instanceof Error) {
        if (err.message.includes('401') || err.message.includes('Unauthorized')) {
          errorMessage = 'Please log in to delete changelogs'
        } else if (err.message.includes('404') || err.message.includes('not found')) {
          errorMessage = 'Changelog not found'
        } else if (err.message.includes('403') || err.message.includes('Forbidden')) {
          errorMessage = 'You do not have permission to delete this changelog'
        } else if (err.message.includes('Network') || err.message.includes('fetch')) {
          errorMessage = 'Unable to connect to the server. Please check your connection.'
        }
      }
      
      setDeleteError(errorMessage)
      setIsDeleting(false)
    }
  }

  const openDeleteModal = () => {
    setDeleteError(null)
    setShowDeleteModal(true)
  }

  const closeDeleteModal = () => {
    setShowDeleteModal(false)
    setIsDeleting(false)
    setDeleteError(null)
  }

  const handleGitHubImport = (data: { owner: string; repo: string; releaseTag: string; content: string }) => {
    setVersion(data.releaseTag)
    setTitle(`Release ${data.releaseTag}`)
    setContent(data.content)
  }

  const handlePublish = () => {
    if (!version || !title || !content) {
      alert("Please fill in all fields")
      return
    }
    alert(`Changelog ${version} published successfully!`)
    window.location.href = "/dashboard/changelogs"
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex flex-col lg:flex-row min-h-screen bg-white">
          <DashboardSidebar />
          <main className="flex-1 flex items-center justify-center pt-16 lg:pt-0">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-sm sm:text-base text-muted-foreground">Loading changelog...</p>
            </div>
          </main>
        </div>
      </ProtectedRoute>
    )
  }

  if (error) {
    return (
      <ProtectedRoute>
        <div className="flex flex-col lg:flex-row min-h-screen bg-white">
          <DashboardSidebar />
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
              <Link href="/dashboard/changelogs">
                <Button variant="ghost" className="mb-4 text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Changelogs
                </Button>
              </Link>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-red-800 mb-2">Error Loading Changelog</h2>
                <p className="text-red-600">{error}</p>
              </div>
            </div>
          </main>
        </div>
      </ProtectedRoute>
    )
  }

  if (!changelog) {
    return (
      <ProtectedRoute>
        <div className="flex flex-col lg:flex-row min-h-screen bg-white">
          <DashboardSidebar />
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
            {/* Header */}
            <div className="mb-8">
              <Link href="/dashboard/changelogs">
                <Button variant="ghost" className="mb-4 text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Changelogs
                </Button>
              </Link>

              <h1 className="text-4xl font-bold text-foreground mb-2">Create New Changelog</h1>
              <p className="text-lg text-muted-foreground">
                Create a changelog with markdown editor or import from GitHub
              </p>
            </div>

            {/* Creation Form */}
            <div className="space-y-6">
              {/* Version and Title */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Version</label>
                  <input
                    type="text"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="e.g., v2.0.0"
                    className="w-full px-4 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Major Release"
                    className="w-full px-4 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>
              </div>

              {/* GitHub Import Button */}
              <div className="flex gap-2">
                <Button
                  onClick={() => setShowGitHubModal(true)}
                  variant="outline"
                  className="border border-blue-100/20 text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  Import from GitHub
                </Button>
              </div>

              {/* Markdown Editor */}
              <div>
                <label className="block text-sm font-medium mb-2">Changelog Content</label>
                <MarkdownEditor value={content} onChange={setContent} />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end">
                <Link href="/dashboard/changelogs">
                  <Button variant="outline" className="border border-blue-100/20 rounded-lg bg-transparent">
                    Cancel
                  </Button>
                </Link>
                <Button onClick={handlePublish} className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
                  Publish Changelog
                </Button>
              </div>
            </div>

            {/* GitHub Import Modal */}
            <GitHubImportModal
              isOpen={showGitHubModal}
              onClose={() => setShowGitHubModal(false)}
              onImport={handleGitHubImport}
            />

            {/* Delete Confirmation Modal */}
            {changelog && (
              <DeleteConfirmModal
                isOpen={showDeleteModal}
                title="Delete Changelog"
                message={`Are you sure you want to delete "${changelog.title}"? This action cannot be undone.`}
                onConfirm={handleDelete}
                onCancel={closeDeleteModal}
                isLoading={isDeleting}
                error={deleteError}
              />
            )}
          </div>
        </main>
      </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="flex flex-col lg:flex-row min-h-screen bg-white">
        <DashboardSidebar />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-blue-50 to-white">
          <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
            {/* Header */}
            <div className="mb-6 sm:mb-8">
              <Link href="/dashboard/changelogs">
                <Button variant="ghost" className="mb-4 sm:mb-6 text-blue-600 hover:text-blue-700 hover:bg-blue-50 text-sm sm:text-base">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Changelogs
                </Button>
              </Link>

              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3">
                    <span className="px-2 sm:px-3 py-1 sm:py-1.5 bg-blue-100 text-blue-800 text-xs sm:text-sm font-semibold rounded-full">
                      {changelog.version}
                    </span>
                    {changelog.published && (
                      <span className="px-2 sm:px-3 py-1 sm:py-1.5 bg-green-100 text-green-800 text-xs sm:text-sm font-semibold rounded-full">
                        Published
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 sm:mb-3 leading-tight">{changelog.title}</h1>
                  <p className="text-xs sm:text-sm text-gray-500">{changelog.createdAt}</p>
                </div>

                <div className="flex flex-wrap gap-2 flex-shrink-0">
                <Link href={`/dashboard/changelogs/${id}/edit`}>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-1 sm:gap-2 text-xs sm:text-sm px-3 sm:px-4">
                    <Edit2 className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Edit</span>
                  </Button>
                </Link>
                <Button
                  onClick={openDeleteModal}
                  variant="outline"
                  className="border border-red-100/20 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-1 sm:gap-2 bg-transparent text-xs sm:text-sm px-3 sm:px-4"
                >
                  <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Delete</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Content */}
          <article className="bg-white border border-gray-200 rounded-xl sm:rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 sm:p-6 lg:p-12">
              <MarkdownRenderer 
                content={changelog.content}
                className="text-gray-700 text-sm sm:text-base"
              />
            </div>
          </article>
        </div>
      </main>
    </div>
    </ProtectedRoute>
  )
}
