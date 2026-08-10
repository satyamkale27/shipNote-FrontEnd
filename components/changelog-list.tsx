"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Trash2, Edit2, Eye, Copy, Check, FileText } from "lucide-react"
import Link from "next/link"
import { apiClient, Changelog, Project, AllUserChangelogsResponse } from "@/lib/api"
import { config } from "@/lib/config"
import ReactMarkdown from 'react-markdown'
import { DeleteConfirmModal } from "@/components/delete-confirm-modal"

interface ChangelogDisplay {
  id: string
  version: string
  title: string
  content: string
  createdAt: string
  autoSynced?: boolean
  project: {
    id: string
    name: string
    slug: string
  }
}

export function ChangelogList() {
  const [changelogs, setChangelogs] = useState<ChangelogDisplay[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [selectedProject, setSelectedProject] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'all' | 'grouped'>('all')
  
  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [changelogToDelete, setChangelogToDelete] = useState<ChangelogDisplay | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Get project ID from config
  // In a real app, this would come from the current project context
  const projectId = config.projectId

  // Convert backend changelog to display format
  const convertChangelogToDisplay = (changelog: Changelog): ChangelogDisplay => {
    // Extract project information
    const projectInfo = typeof changelog.project === 'string' 
      ? { id: changelog.project, name: 'Unknown Project', slug: 'unknown' }
      : changelog.project;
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
    const getTitle = (changelog: Changelog) => {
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
    const generateContent = (changelog: Changelog) => {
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
      id: changelog._id,
      version: changelog.version,
      title: getTitle(changelog),
      content: changelog.content || generateContent(changelog), // Use raw markdown content if available
      createdAt: formatDate(changelog.createdAt),
      autoSynced: changelog.autoSynced || false, // Auto-synced if created via GitHub webhook/release
      project: {
        id: projectInfo._id,
        name: projectInfo.name,
        slug: projectInfo.slug
      }
    }
  }

  // Load changelogs from backend
  useEffect(() => {
    const loadChangelogs = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Try to get all user changelogs first
        try {
          const allUserData = await apiClient.getAllUserChangelogs()
          console.log('All user data:', allUserData)
          console.log('Projects:', allUserData.projects.map(p => ({ id: p._id, name: p.name, slug: p.slug })))
          console.log('Changelogs:', allUserData.changelogs.map(c => ({ id: c._id, projectId: typeof c.project === 'object' ? c.project._id : c.project, projectName: typeof c.project === 'object' ? c.project.name : 'unknown' })))
          setProjects(allUserData.projects)
          const displayChangelogs = allUserData.changelogs.map(convertChangelogToDisplay)
          console.log('Display changelogs:', displayChangelogs)
          setChangelogs(displayChangelogs)
        } catch (allUserErr) {
          console.log('Failed to get all user changelogs, falling back to single project:', allUserErr)
          
          // Fallback to single project approach
          let targetProjectId = projectId
          try {
            const userProjects = await apiClient.getProjects()
            if (userProjects && userProjects.length > 0) {
              targetProjectId = userProjects[0]._id
            }
          } catch (projectErr) {
            console.log('Using fallback project ID:', projectId)
          }
          
          const backendChangelogs = await apiClient.getProjectChangelogs(targetProjectId)
          const displayChangelogs = backendChangelogs.map(convertChangelogToDisplay)
          setChangelogs(displayChangelogs)
          
          // Set projects for filtering
          setProjects([{ _id: targetProjectId, name: 'Current Project', slug: 'current' }])
        }
      } catch (err) {
        console.error('Failed to load changelogs:', err)
        
        // Determine user-friendly error message
        let errorMessage = 'Unable to load changelogs at this time'
        if (err instanceof Error) {
          if (err.message.includes('401') || err.message.includes('Unauthorized')) {
            errorMessage = 'Please log in to view your changelogs'
          } else if (err.message.includes('404') || err.message.includes('not found')) {
            errorMessage = 'No changelogs found for this project'
          } else if (err.message.includes('403') || err.message.includes('Forbidden')) {
            errorMessage = 'You do not have permission to view these changelogs'
          } else if (err.message.includes('Network') || err.message.includes('fetch')) {
            errorMessage = 'Unable to connect to the server. Please check your connection.'
          }
        }
        
        setError(errorMessage)
        
        // Fallback to demo data if API fails
        setChangelogs([
          {
            id: "demo-1",
            version: "v2.0.0",
            title: "Major Release - GitHub Integration",
            content: "## Features\n- GitHub release import\n- Auto-sync from GitHub\n- Markdown editor\n\n## Bug Fixes\n- Fixed changelog display\n- Improved performance",
            createdAt: "2 days ago",
            autoSynced: true,
            project: {
              id: "demo-project-1",
              name: "Demo Project",
              slug: "demo-project"
            }
          },
          {
            id: "demo-2",
            version: "v1.9.5",
            title: "Bug Fixes and Improvements",
            content: "## Bug Fixes\n- Fixed sidebar navigation\n- Improved mobile responsiveness\n\n## Improvements\n- Better error handling\n- Enhanced UI consistency",
            createdAt: "1 week ago",
            autoSynced: false,
            project: {
              id: "demo-project-1",
              name: "Demo Project",
              slug: "demo-project"
            }
          },
        ])
        setProjects([
          {
            _id: "demo-project-1",
            name: "Demo Project",
            slug: "demo-project"
          }
        ])
      } finally {
        setLoading(false)
      }
    }

    loadChangelogs()
  }, [projectId])

  // Filter and group changelogs based on selected project and view mode
  const filteredChangelogs = changelogs.filter(changelog => {
    // Only show changelogs whose project is in the current projects list
    const projectExists = projects.some(p => p._id === changelog.project.id)
    if (!projectExists) {
      console.log('Hiding changelog from non-existent project:', {
        changelogId: changelog.id,
        changelogProjectId: changelog.project.id,
        changelogProjectName: changelog.project.name
      })
      return false
    }
    
    const matches = selectedProject === 'all' || changelog.project.id === selectedProject
    console.log('Filtering changelog:', {
      changelogId: changelog.id,
      changelogProjectId: changelog.project.id,
      changelogProjectName: changelog.project.name,
      selectedProject,
      availableProjects: projects.map(p => ({ id: p._id, name: p.name })),
      matches
    })
    return matches
  })

  const groupedChangelogs = projects.reduce((acc, project) => {
    const projectChangelogs = changelogs.filter(changelog => {
      // Only include changelogs whose project is in the current projects list
      const projectExists = projects.some(p => p._id === changelog.project.id)
      return projectExists && changelog.project.id === project._id
    })
    if (projectChangelogs.length > 0) {
      acc[project._id] = {
        project,
        changelogs: projectChangelogs
      }
    }
    return acc
  }, {} as Record<string, { project: Project; changelogs: ChangelogDisplay[] }>)

  const handleDelete = async () => {
    if (!changelogToDelete) return

    setIsDeleting(true)
    setDeleteError(null)
    
    try {
      await apiClient.deleteChangelog(changelogToDelete.project.id, changelogToDelete.id)
      
      // Remove from list
      setChangelogs(changelogs.filter((c) => c.id !== changelogToDelete.id))
      
      // Show success message
      setSuccessMessage(`Changelog "${changelogToDelete.title}" deleted successfully!`)
      
      // Close modal
      setDeleteModalOpen(false)
      setChangelogToDelete(null)
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000)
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
    } finally {
      setIsDeleting(false)
    }
  }

  const openDeleteModal = (changelog: ChangelogDisplay) => {
    setChangelogToDelete(changelog)
    setDeleteError(null)
    setDeleteModalOpen(true)
  }

  const closeDeleteModal = () => {
    setDeleteModalOpen(false)
    setChangelogToDelete(null)
    setDeleteError(null)
    setIsDeleting(false)
  }

  const handleCopyVersion = (version: string, id: string) => {
    navigator.clipboard.writeText(version)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Changelogs</h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage and track all your product releases</p>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-700">{successMessage}</p>
        </div>
      )}

      {/* Filters and Controls */}
      {projects.length > 1 && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-900 mb-3">Filter by Project</label>
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium"
              >
                <option value="all">All Projects ({changelogs.length})</option>
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name} ({changelogs.filter(c => c.project.id === project._id).length})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-900 mb-3">View Mode</label>
              <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                <Button
                  variant={viewMode === 'all' ? 'default' : 'ghost'}
                  onClick={() => setViewMode('all')}
                  className={`flex-1 font-medium transition-all ${
                    viewMode === 'all' 
                      ? 'bg-white shadow-sm text-gray-900' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  All Changelogs
                </Button>
                <Button
                  variant={viewMode === 'grouped' ? 'default' : 'ghost'}
                  onClick={() => setViewMode('grouped')}
                  className={`flex-1 font-medium transition-all ${
                    viewMode === 'grouped' 
                      ? 'bg-white shadow-sm text-gray-900' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  Grouped by Project
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading changelogs...</p>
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

      {/* Changelogs Grid */}
      {!loading && (
        <div className="space-y-6">
          {viewMode === 'all' ? (
            // All changelogs view
            <div className="grid gap-4">
              {filteredChangelogs.map((changelog) => (
                <div
                  key={changelog.id}
                  className="bg-white border border-blue-100/20 rounded-xl p-4 sm:p-6 hover:shadow-lg transition-shadow"
                >
                  {/* Project Badge */}
                  <div className="flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
                    <span className="inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border border-blue-200">
                      {changelog.project.name}
                    </span>
                    {changelog.autoSynced && (
                      <span className="inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border border-green-200">
                        Auto-synced
                      </span>
                    )}
                  </div>
                  
                  {/* Version Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 mb-3 sm:mb-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                        <h3 className="text-base sm:text-lg font-bold text-foreground truncate">{changelog.version}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{changelog.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{changelog.createdAt}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() => handleCopyVersion(changelog.version, changelog.id)}
                        variant="outline"
                        size="sm"
                        className="border border-blue-100/20 text-foreground hover:bg-blue-50 rounded-lg flex items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3"
                      >
                        {copiedId === changelog.id ? (
                          <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
                        ) : (
                          <Copy className="w-3 h-3 sm:w-4 sm:h-4" />
                        )}
                        <span className="hidden sm:inline">Copy</span>
                      </Button>
                      <Link href={`/dashboard/changelogs/${changelog.id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border border-blue-100/20 text-foreground hover:bg-blue-50 rounded-lg flex items-center gap-1 sm:gap-2 bg-transparent text-xs sm:text-sm px-2 sm:px-3"
                        >
                          <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden sm:inline">View</span>
                        </Button>
                      </Link>
                      <Link href={`/dashboard/changelogs/${changelog.id}/edit`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border border-blue-100/20 text-foreground hover:bg-blue-50 rounded-lg flex items-center gap-1 sm:gap-2 bg-transparent text-xs sm:text-sm px-2 sm:px-3"
                        >
                          <Edit2 className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden sm:inline">Edit</span>
                        </Button>
                      </Link>
                      <Button
                        onClick={() => openDeleteModal(changelog)}
                        variant="outline"
                        size="sm"
                        className="border border-red-100/20 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3"
                      >
                        <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="hidden sm:inline">Delete</span>
                      </Button>
                    </div>
                  </div>

                  {/* Content Preview */}
                  <div className="bg-blue-50 border border-blue-100/20 rounded-lg p-3 sm:p-4 prose prose-sm max-w-none">
                    <div className="text-xs sm:text-sm text-foreground line-clamp-3">
                      <ReactMarkdown>{changelog.content}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // Grouped by project view
            <div className="space-y-8">
              {Object.values(groupedChangelogs).map(({ project, changelogs: projectChangelogs }) => (
                <div key={project._id} className="space-y-4">
                  <div className="flex items-center gap-4 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"></div>
                      <h2 className="text-xl font-bold text-gray-900">{project.name}</h2>
                    </div>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                      {projectChangelogs.length} changelog{projectChangelogs.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="grid gap-4">
                    {projectChangelogs.map((changelog) => (
                      <div
                        key={changelog.id}
                        className="bg-white border border-blue-100/20 rounded-xl p-6 hover:shadow-lg transition-shadow"
                      >
                        {/* Version Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-bold text-foreground">{changelog.version}</h3>
                              {changelog.autoSynced && (
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">Auto-synced</span>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{changelog.title}</p>
                            <p className="text-xs text-muted-foreground mt-1">{changelog.createdAt}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleCopyVersion(changelog.version, changelog.id)}
                              variant="outline"
                              size="sm"
                              className="border border-blue-100/20 text-foreground hover:bg-blue-50 rounded-lg flex items-center gap-2"
                            >
                              {copiedId === changelog.id ? (
                                <Check className="w-4 h-4 text-green-600" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </Button>
                            <Link href={`/dashboard/changelogs/${changelog.id}`}>
                              <Button
                                variant="outline"
                                size="sm"
                                className="border border-blue-100/20 text-foreground hover:bg-blue-50 rounded-lg flex items-center gap-2 bg-transparent"
                              >
                                <Eye className="w-4 h-4" />
                                View
                              </Button>
                            </Link>
                            <Link href={`/dashboard/changelogs/${changelog.id}/edit`}>
                              <Button
                                variant="outline"
                                size="sm"
                                className="border border-blue-100/20 text-foreground hover:bg-blue-50 rounded-lg flex items-center gap-2 bg-transparent"
                              >
                                <Edit2 className="w-4 h-4" />
                                Edit
                              </Button>
                            </Link>
                            <Button
                              onClick={() => openDeleteModal(changelog)}
                              variant="outline"
                              size="sm"
                              className="border border-red-100/20 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete
                            </Button>
                          </div>
                        </div>

                        {/* Content Preview */}
                        <div className="bg-blue-50 border border-blue-100/20 rounded-lg p-4 prose prose-sm max-w-none">
                          <div className="text-sm text-foreground line-clamp-3">
                            <ReactMarkdown>{changelog.content}</ReactMarkdown>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {filteredChangelogs.length === 0 && !loading && !error && (
            <div className="bg-white border border-blue-100/20 rounded-xl p-12 text-center">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Changelogs Yet</h3>
                <p className="text-gray-600 mb-6">
                  Get started by creating your first project and changelog. Keep your users informed about updates, new features, and improvements.
                </p>
                <div className="flex gap-3 justify-center">
                  <Link href="/dashboard/projects/new">
                    <Button className="bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 rounded-lg font-medium px-6 py-2 shadow-md">
                      Create Project
                    </Button>
                  </Link>
                  {projects.length > 0 && (
                    <Link href={`/dashboard/changelogs/new?project=${projects[0]._id}`}>
                      <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50 rounded-lg font-medium px-6 py-2">
                        Create Changelog
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {changelogToDelete && (
        <DeleteConfirmModal
          isOpen={deleteModalOpen}
          title="Delete Changelog"
          message={`Are you sure you want to delete "${changelogToDelete.title}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={closeDeleteModal}
          isLoading={isDeleting}
          error={deleteError}
        />
      )}
    </div>
  )
}
