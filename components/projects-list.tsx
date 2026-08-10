"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { FolderPlus, Github, Settings, Eye, Copy, Check, Calendar, Key, Plus, EyeOff, ChevronLeft, ChevronRight } from "lucide-react"
import { apiClient, Project } from "@/lib/api"

export function ProjectsList() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copiedWebhookSecret, setCopiedWebhookSecret] = useState<string | null>(null)
  const [visibleWebhookSecrets, setVisibleWebhookSecrets] = useState<Set<string>>(new Set())
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalProjects, setTotalProjects] = useState(0)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [hasPreviousPage, setHasPreviousPage] = useState(false)

  useEffect(() => {
    const loadProjects = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const result = await apiClient.getProjects(currentPage, 6)
        
        // Validate response structure
        if (!result || !result.projects) {
          throw new Error('Invalid response format from server')
        }
        
        const projectsList = Array.isArray(result.projects) ? result.projects : []
        const pagination = result.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalProjects: 0,
          limit: 6,
          hasNextPage: false,
          hasPreviousPage: false
        }
        
        console.log('Projects pagination response:', {
          projectsCount: projectsList.length,
          pagination: pagination,
          currentPage: pagination.currentPage,
          totalPages: pagination.totalPages,
          totalProjects: pagination.totalProjects
        })
        
        // If current page has no projects but page > 1, redirect to last valid page
        if (projectsList.length === 0 && pagination.currentPage > 1 && pagination.totalPages > 0) {
          // Fetch the last page instead
          const lastPageResult = await apiClient.getProjects(pagination.totalPages, 6)
          
          if (!lastPageResult || !lastPageResult.projects) {
            throw new Error('Invalid response format from server')
          }
          
          const lastPageProjects = Array.isArray(lastPageResult.projects) ? lastPageResult.projects : []
          const lastPagePagination = lastPageResult.pagination || pagination
          
          setProjects(lastPageProjects)
          setCurrentPage(lastPagePagination.currentPage)
          setTotalPages(lastPagePagination.totalPages)
          setTotalProjects(lastPagePagination.totalProjects)
          setHasNextPage(lastPagePagination.hasNextPage)
          setHasPreviousPage(lastPagePagination.hasPreviousPage)
        } else {
          setProjects(projectsList)
          setCurrentPage(pagination.currentPage)
          setTotalPages(pagination.totalPages)
          setTotalProjects(pagination.totalProjects)
          setHasNextPage(pagination.hasNextPage)
          setHasPreviousPage(pagination.hasPreviousPage)
        }
      } catch (err) {
        console.error('Failed to load projects:', err)
        
        let errorMessage = 'Unable to load projects at this time'
        if (err instanceof Error) {
          if (err.message.includes('401') || err.message.includes('Unauthorized')) {
            errorMessage = 'Please log in to view your projects'
          } else if (err.message.includes('404') || err.message.includes('not found')) {
            errorMessage = 'Projects not found'
          } else if (err.message.includes('400') || err.message.includes('invalid') || err.message.includes('Invalid')) {
            errorMessage = 'Invalid pagination parameters. Please refresh the page.'
          } else if (err.message.includes('Network') || err.message.includes('fetch')) {
            errorMessage = 'Unable to connect to the server. Please check your connection.'
          } else {
            errorMessage = `Error: ${err.message}`
          }
        }
        
        setError(errorMessage)
        // Clear projects on error
        setProjects([])
      } finally {
        setLoading(false)
      }
    }

    loadProjects()
  }, [currentPage])

  const handleCopyWebhookSecret = (webhookSecret: string) => {
    navigator.clipboard.writeText(webhookSecret)
    setCopiedWebhookSecret(webhookSecret)
    setTimeout(() => setCopiedWebhookSecret(null), 2000)
  }

  const toggleWebhookSecretVisibility = (projectId: string) => {
    setVisibleWebhookSecrets(prev => {
      const newSet = new Set(prev)
      if (newSet.has(projectId)) {
        newSet.delete(projectId)
      } else {
        newSet.add(projectId)
      }
      return newSet
    })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0 flex-1 pr-2 sm:pr-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Projects</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage your projects and their settings</p>
        </div>
        <Link href="/dashboard/projects/new" className="flex-shrink-0">
          <Button className="bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 rounded-lg font-medium flex items-center gap-2 shadow-md px-4 sm:px-6 py-2 w-full sm:w-auto">
            <FolderPlus className="w-4 h-4" />
            <span className="whitespace-nowrap">New Project</span>
          </Button>
        </Link>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading projects...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      )}

      {/* Projects Grid */}
      {!loading && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project._id}
              className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow flex flex-col"
            >
              {/* Project Header */}
              <div className="flex items-start justify-between mb-4 gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-foreground truncate" title={project.name}>
                    {project.name}
                  </h3>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link href={`/dashboard/projects/${project._id}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg flex items-center gap-2"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </Button>
                  </Link>
                </div>
              </div>

              {/* GitHub Repository */}
              {project.githubRepoUrl && (
                <div className="flex items-center gap-2 mb-4">
                  <Github className="w-4 h-4 text-gray-500" />
                  <a
                    href={project.githubRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-800 truncate"
                  >
                    {project.githubRepoUrl.replace('https://github.com/', '')}
                  </a>
                </div>
              )}

              {/* Webhook Secret - Only show if GitHub is integrated */}
              {project.githubRepoUrl && project.githubWebhookSecret && (
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Key className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Webhook Secret</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2 bg-gray-100 rounded-lg text-sm font-mono text-gray-800 truncate">
                      {visibleWebhookSecrets.has(project._id) ? project.githubWebhookSecret : '•'.repeat(project.githubWebhookSecret?.length || 20)}
                    </code>
                    <Button
                      onClick={() => toggleWebhookSecretVisibility(project._id)}
                      variant="outline"
                      size="sm"
                      className="border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg p-2"
                      title={visibleWebhookSecrets.has(project._id) ? "Hide Webhook Secret" : "Show Webhook Secret"}
                    >
                      {visibleWebhookSecrets.has(project._id) ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      onClick={() => handleCopyWebhookSecret(project.githubWebhookSecret)}
                      variant="outline"
                      size="sm"
                      className="border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg p-2"
                      title="Copy Webhook Secret"
                    >
                      {copiedWebhookSecret === project.githubWebhookSecret ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {/* Email Notifications Status */}
              <div className="mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
                    Coming soon
                  </span>
                  <span className="text-sm text-gray-600">
                    Email notifications
                  </span>
                </div>
              </div>

              {/* Created Date */}
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                <Calendar className="w-4 h-4" />
                <span>Created {formatDate(project.createdAt)}</span>
              </div>

              {/* Spacer to push buttons to bottom */}
              <div className="flex-grow"></div>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <Link href={`/dashboard/projects/${project._id}/changelogs`} className="flex-1 min-w-0">
                  <Button
                    variant="outline"
                    className="w-full border border-blue-200 text-blue-700 hover:bg-blue-50 rounded-lg flex items-center justify-center gap-1 text-xs px-2 py-2"
                  >
                    <Eye className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">View Changelogs</span>
                  </Button>
                </Link>
                <Link href={`/dashboard/changelogs/new?projectId=${project._id}`} className="flex-1 min-w-0">
                  <Button
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-lg flex items-center justify-center gap-1 text-xs px-2 py-2"
                  >
                    <Plus className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">New</span>
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && projects.length === 0 && !error && totalProjects === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FolderPlus className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No projects yet</h3>
          <p className="text-gray-600 mb-4">Create your first project to start tracking changelogs</p>
          <Link href="/dashboard/projects/new">
            <Button className="bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 rounded-lg font-medium flex items-center gap-2 shadow-md px-6 py-2">
              <FolderPlus className="w-4 h-4" />
              Create First Project
            </Button>
          </Link>
        </div>
      )}

      {/* Pagination Controls - Always show when there are projects */}
      {!loading && projects.length > 0 && totalProjects > 0 && (
        <div className="flex items-center justify-between pt-6 border-t border-blue-100/30">
          <p className="text-sm text-gray-500">
            Showing{' '}
            <span className="font-medium text-gray-900">
              {totalPages > 1 ? (currentPage - 1) * 6 + 1 : 1}
            </span>
            {' '}-{' '}
            <span className="font-medium text-gray-900">
              {totalPages > 1 ? Math.min(currentPage * 6, totalProjects) : totalProjects}
            </span>
            {' '}of{' '}
            <span className="font-medium text-gray-900">{totalProjects}</span>
            {' '}project{totalProjects !== 1 ? 's' : ''}
          </p>

          {/* Show pagination controls if there are multiple pages (more than 6 projects) */}
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={!hasPreviousPage || loading}
                variant="outline"
                className="border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg px-4 py-2 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <Button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      disabled={loading}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      className={`rounded-lg px-3 py-2 min-w-[40px] ${
                        currentPage === pageNum
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
                          : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>

              <Button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={!hasNextPage || loading}
                variant="outline"
                className="border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg px-4 py-2 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
