"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { MarkdownEditor } from "@/components/markdown-editor"
import { Button } from "@/components/ui/button"
import { Save, Send, Github, FolderOpen, Trash2, Clock } from "lucide-react"
import { apiClient, CreateChangelogData } from "@/lib/api"
import { config } from "@/lib/config"
import { useAuth } from "@/contexts/AuthContext"

// Interface for draft data
interface DraftData {
  id: string
  projectId: string
  projectName: string
  version: string
  title: string
  content: string
  savedAt: string
}

export default function NewChangelogPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const [version, setVersion] = useState("")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [currentProjectId, setCurrentProjectId] = useState<string>("")
  const [projects, setProjects] = useState<any[]>([])
  const [selectedProjectId, setSelectedProjectId] = useState<string>("")
  const [showImportModal, setShowImportModal] = useState(false)
  const [githubToken, setGithubToken] = useState("")
  const [importingReleases, setImportingReleases] = useState(false)
  const [releases, setReleases] = useState<any[]>([])
  const [importError, setImportError] = useState<string | null>(null)
  const [savedDrafts, setSavedDrafts] = useState<DraftData[]>([])
  const [showDrafts, setShowDrafts] = useState(false)

  // Get current project ID
  useEffect(() => {
    const getCurrentProject = async () => {
      try {
        console.log('Getting projects...')
        console.log('Current token:', apiClient.getToken() || 'No token found')
        console.log('API Base URL:', apiClient.getBaseURL())
        
        // Fetch all projects with a high limit for the dropdown
        const result = await apiClient.getProjects(1, 100)
        const projectList = result.projects
        console.log('Projects received:', projectList)
        setProjects(projectList)
        
        // Check if project ID is provided in URL params (support both 'projectId' and 'project')
        const projectParam = searchParams.get('projectId') || searchParams.get('project')
        if (projectParam && projectList.length > 0) {
          const project = projectList.find(p => p._id === projectParam)
          if (project) {
            setCurrentProjectId(projectParam)
            setSelectedProjectId(projectParam)
            console.log('Set project ID from URL param:', projectParam)
            return
          }
        }
        
        // If no project param or project not found, use first project
        if (projectList.length > 0) {
          setCurrentProjectId(projectList[0]._id)
          setSelectedProjectId(projectList[0]._id)
          console.log('Set project ID to first project:', projectList[0]._id)
        } else {
          setCurrentProjectId(config.projectId)
          setSelectedProjectId(config.projectId)
          console.log('No projects found, using config project ID:', config.projectId)
        }
      } catch (error) {
        console.error('Failed to get projects:', error)
        setCurrentProjectId(config.projectId)
        setSelectedProjectId(config.projectId)
        console.log('Error getting projects, using config project ID:', config.projectId)
      }
    }
    getCurrentProject()
  }, [searchParams])

  // Load drafts from localStorage on mount
  useEffect(() => {
    if (!user?.email) return
    
    try {
      const draftsKey = `changelog-drafts-${user.email}`
      const draftsString = localStorage.getItem(draftsKey)
      if (draftsString) {
        const drafts = JSON.parse(draftsString) as DraftData[]
        setSavedDrafts(drafts)
      }
    } catch (error) {
      console.error('Failed to load drafts from localStorage:', error)
      setMessage('Failed to load saved drafts')
      setTimeout(() => setMessage(''), 3000)
    }
  }, [user])

  // Helper function to get all drafts from localStorage (user-specific)
  const loadDraftsFromStorage = (): DraftData[] => {
    if (!user?.email) return []
    
    try {
      const draftsKey = `changelog-drafts-${user.email}`
      const draftsString = localStorage.getItem(draftsKey)
      if (draftsString) {
        return JSON.parse(draftsString) as DraftData[]
      }
      return []
    } catch (error) {
      console.error('Failed to load drafts:', error)
      return []
    }
  }

  // Helper function to save drafts to localStorage (user-specific)
  const saveDraftsToStorage = (drafts: DraftData[]) => {
    if (!user?.email) {
      throw new Error('User not logged in')
    }
    
    try {
      const draftsKey = `changelog-drafts-${user.email}`
      localStorage.setItem(draftsKey, JSON.stringify(drafts))
    } catch (error) {
      console.error('Failed to save drafts:', error)
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        throw new Error('Storage quota exceeded. Please delete some old drafts.')
      }
      throw new Error('Failed to save draft to browser storage')
    }
  }

  // Load a draft into the editor
  const handleLoadDraft = (draft: DraftData) => {
    setVersion(draft.version)
    setTitle(draft.title)
    setContent(draft.content)
    setSelectedProjectId(draft.projectId)
    setShowDrafts(false)
    setMessage("✅ Draft loaded successfully!")
    setTimeout(() => setMessage(''), 3000)
  }

  // Delete a draft
  const handleDeleteDraft = (draftId: string) => {
    try {
      const existingDrafts = loadDraftsFromStorage()
      const updatedDrafts = existingDrafts.filter(d => d.id !== draftId)
      saveDraftsToStorage(updatedDrafts)
      setSavedDrafts(updatedDrafts)
      setMessage("✅ Draft deleted successfully!")
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Failed to delete draft:', error)
      setMessage("❌ Failed to delete draft")
      setTimeout(() => setMessage(''), 3000)
    }
  }

  // Format date for display
  const formatDraftDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const handleSaveDraft = () => {
    if (!version || !title || !content) {
      setMessage("Please fill in all fields to save draft")
      setTimeout(() => setMessage(''), 3000)
      return
    }

    if (version.length > 50) {
      setMessage("Version cannot exceed 50 characters")
      setTimeout(() => setMessage(''), 3000)
      return
    }

    if (title.length > 200) {
      setMessage("Title cannot exceed 200 characters")
      setTimeout(() => setMessage(''), 3000)
      return
    }

    if (content.length > 125000) {
      setMessage("Changelog content cannot exceed 125,000 characters")
      setTimeout(() => setMessage(''), 3000)
      return
    }

    if (!selectedProjectId) {
      setMessage("No project selected. Please select a project first.")
      setTimeout(() => setMessage(''), 3000)
      return
    }

    try {
      const currentProject = projects.find(p => p._id === selectedProjectId)
      const projectName = currentProject?.name || 'Unknown Project'
      
      // Create draft object
      const draft: DraftData = {
        id: `draft-${Date.now()}`,
        projectId: selectedProjectId,
        projectName: projectName,
        version,
        title,
        content,
        savedAt: new Date().toISOString()
      }

      // Load existing drafts
      const existingDrafts = loadDraftsFromStorage()
      
      // Check if a draft with same version and project already exists
      const existingDraftIndex = existingDrafts.findIndex(
        d => d.version === version && d.projectId === selectedProjectId
      )

      if (existingDraftIndex !== -1) {
        // Update existing draft
        existingDrafts[existingDraftIndex] = draft
        saveDraftsToStorage(existingDrafts)
        setSavedDrafts(existingDrafts)
        setMessage("✅ Draft updated successfully!")
      } else {
        // Add new draft
        const updatedDrafts = [...existingDrafts, draft]
        saveDraftsToStorage(updatedDrafts)
        setSavedDrafts(updatedDrafts)
        setMessage("✅ Draft saved successfully!")
      }
      
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Failed to save draft:', error)
      
      let errorMessage = 'Failed to save draft to browser storage'
      if (error instanceof Error) {
        errorMessage = error.message
      }
      
      setMessage(`❌ ${errorMessage}`)
      setTimeout(() => setMessage(''), 5000)
    }
  }

  const handlePublish = async () => {
    if (!version || !title || !content) {
      setMessage("Please fill in all fields")
      return
    }

    if (version.length > 50) {
      setMessage("Version cannot exceed 50 characters")
      return
    }

    if (title.length > 200) {
      setMessage("Title cannot exceed 200 characters")
      return
    }

    if (content.length > 125000) {
      setMessage("Changelog content cannot exceed 125,000 characters")
      return
    }

    if (!selectedProjectId) {
      setMessage("No project selected. Please select a project first.")
      return
    }

    setLoading(true)
    try {
      console.log('Starting changelog creation...')
      console.log('Selected project ID:', selectedProjectId)
      console.log('Current token:', apiClient.getToken() || 'No token found')
      console.log('API Base URL:', apiClient.getBaseURL())
      console.log('Version:', version)
      console.log('Content:', content)
      
      const changelogData: CreateChangelogData = {
        version,
        title, // Include the title field
        releaseDate: new Date().toISOString(),
        content: content, // Store raw markdown content
        categorizedEntries: {
          features: [],
          bugFixes: [],
          breaking: [],
          documentation: [],
          other: []
        }
      }
      
      console.log('Changelog data to send:', changelogData)

      // Create changelog first
      console.log('Creating changelog...')
      const changelog = await apiClient.createChangelog(selectedProjectId, changelogData)
      console.log('Changelog created:', changelog)
      
      // Then publish it
      console.log('Publishing changelog...')
      await apiClient.publishChangelog(selectedProjectId, changelog._id)
      console.log('Changelog published successfully')
      
      // Clear draft from localStorage after successful publish
      try {
        const existingDrafts = loadDraftsFromStorage()
        const updatedDrafts = existingDrafts.filter(
          d => !(d.version === version && d.projectId === selectedProjectId)
        )
        saveDraftsToStorage(updatedDrafts)
        setSavedDrafts(updatedDrafts)
      } catch (draftError) {
        console.error('Failed to clear draft from localStorage:', draftError)
        // Don't fail the publish operation due to draft clearing error
      }
      
      setMessage("✅ Changelog published successfully!")
      setTimeout(() => {
        setMessage("")
        setVersion("")
        setTitle("")
        setContent("")
        router.push('/dashboard/changelogs')
      }, 2000)
    } catch (error) {
      console.error('Failed to publish changelog:', error)
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      })
      
      let errorMessage = 'Failed to publish changelog. Please try again.'
      if (error instanceof Error) {
        if (error.message.includes('50 characters') || error.message.includes('Version')) {
          errorMessage = 'Version cannot exceed 50 characters'
        } else if (error.message.includes('200 characters') || error.message.includes('Title')) {
          errorMessage = 'Title cannot exceed 200 characters'
        } else if (error.message.includes('125,000 characters')) {
          errorMessage = 'Changelog content cannot exceed 125,000 characters'
        } else if (error.message.includes('409') || error.message.includes('already exists')) {
          errorMessage = 'A changelog with this version already exists'
        } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          errorMessage = 'Please log in to publish changelogs'
        } else if (error.message.includes('404') || error.message.includes('not found')) {
          errorMessage = 'Project not found. Please create a project first.'
        } else if (error.message.includes('Network') || error.message.includes('fetch')) {
          errorMessage = 'Unable to connect to the server. Please check your connection.'
        } else {
          errorMessage = `Error: ${error.message}`
        }
      }
      
      setMessage(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleImportFromGitHub = async () => {
    if (!selectedProjectId || !githubToken || githubToken === 'placeholder') {
      setImportError("Please enter a valid GitHub token")
      return
    }

    const project = projects.find(p => p._id === selectedProjectId)
    if (!project) {
      setImportError("Project not found")
      return
    }

    if (!project.githubRepoUrl || project.githubRepoUrl.trim() === '') {
      setImportError("This project doesn't have a GitHub repository configured. Please add a GitHub URL in the project settings first.")
      return
    }

    setImportingReleases(true)
    setImportError(null)

    try {
      // Fetch releases from GitHub
      const match = project.githubRepoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/)
      if (!match) {
        setImportError("Invalid GitHub repository URL")
        return
      }

      const [, owner, repo] = match
      
      // Clean up repo name (remove .git if present)
      const cleanRepo = repo.replace(/\.git$/, '')
      const cleanOwner = owner
      
      console.log('Fetching releases for:', { owner: cleanOwner, repo: cleanRepo })
      console.log('Full URL:', `https://api.github.com/repos/${cleanOwner}/${cleanRepo}/releases`)
      
      const apiUrl = `https://api.github.com/repos/${cleanOwner}/${cleanRepo}/releases`
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${githubToken}`,
          'Accept': 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28'
        }
      })

      console.log('Response status:', response.status)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.log('Error response:', errorData)
        
        if (response.status === 401 || response.status === 403) {
          throw new Error('Invalid or expired GitHub token. Please check your token and try again.')
        } else if (response.status === 404) {
          throw new Error(`Repository "${cleanOwner}/${cleanRepo}" not found. Please verify the repository URL in your project settings.`)
        } else {
          throw new Error(`Failed to fetch releases. Status: ${response.status}`)
        }
      }

      const releasesData = await response.json()
      
      if (releasesData.length === 0) {
        setImportError("No releases found in this repository")
        return
      }

      setReleases(releasesData)
      setShowImportModal(true)
      setImportError(null)
    } catch (error) {
      console.error('Failed to fetch releases:', error)
      setImportError(error instanceof Error ? error.message : "Failed to fetch GitHub releases. Please check your token and try again.")
    } finally {
      setImportingReleases(false)
    }
  }

  const handleSelectRelease = (release: any) => {
    setVersion(release.tag_name)
    setTitle(release.name || release.tag_name)
    setContent(release.body || '')
    setShowImportModal(false)
    setMessage("Release imported successfully! You can now edit and publish.")
    setTimeout(() => setMessage(""), 5000)
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-white">
      <DashboardSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
          {/* Header */}
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Create New Changelog</h1>
            <p className="text-sm sm:text-base text-muted-foreground">Write and publish a new changelog version</p>
          </div>

          {/* Project Selector - Only show if no project is pre-selected from URL */}
          {projects.length > 1 && !searchParams.get('projectId') && !searchParams.get('project') && (
            <div className="mb-4 sm:mb-6 bg-white border border-gray-200 rounded-xl p-4 sm:p-6 shadow-sm">
              <label className="block text-sm font-semibold text-gray-900 mb-3">Select Project</label>
              <select
                value={selectedProjectId}
                onChange={(e) => {
                  setSelectedProjectId(e.target.value)
                  setCurrentProjectId(e.target.value)
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium"
              >
                <option value="">Select a project...</option>
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-2">
                Choose which project this changelog belongs to
              </p>
            </div>
          )}

          {/* Project Indicator - Show when project is pre-selected from URL */}
          {(searchParams.get('projectId') || searchParams.get('project')) && selectedProjectId && (
            <div className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-blue-900">
                  Creating changelog for: <span className="font-bold">
                    {projects.find(p => p._id === selectedProjectId)?.name || 'Selected Project'}
                  </span>
                </span>
              </div>
            </div>
          )}

          {/* Saved Drafts Section */}
          {savedDrafts.length > 0 && (
            <div className="mb-6 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-5 h-5 text-purple-600" />
                  <h3 className="text-sm font-semibold text-gray-900">
                    Saved Drafts ({savedDrafts.length})
                  </h3>
                </div>
                <Button
                  onClick={() => setShowDrafts(!showDrafts)}
                  variant="outline"
                  size="sm"
                  className="border-purple-200 text-purple-700 hover:bg-purple-100 rounded-lg"
                >
                  {showDrafts ? 'Hide' : 'Show'}
                </Button>
              </div>

              {showDrafts && (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {savedDrafts.map((draft) => (
                    <div
                      key={draft.id}
                      className="bg-white border border-purple-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-gray-900 truncate">{draft.title}</h4>
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-700">
                              {draft.version}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mb-2">{draft.projectName}</p>
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="w-3 h-3" />
                            <span>{formatDraftDate(draft.savedAt)}</span>
                          </div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button
                            onClick={() => handleLoadDraft(draft)}
                            size="sm"
                            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-lg px-3 py-1"
                          >
                            Load
                          </Button>
                          <Button
                            onClick={() => handleDeleteDraft(draft.id)}
                            variant="outline"
                            size="sm"
                            className="border-red-200 text-red-600 hover:bg-red-50 rounded-lg px-3 py-1"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-xs text-purple-700 mt-3 flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                Drafts are saved in your browser and will be cleared after publishing
              </p>
            </div>
          )}

          {/* Message Alert */}
          {message && (
            <div
              className={`mb-6 p-4 rounded-lg flex items-start gap-3 ${
                message.includes("successfully") || message.includes("imported")
                  ? "bg-green-50 text-green-700 border border-green-200"
                  : message.includes("Failed") || message.includes("Error") || message.includes("cannot exceed") || message.includes("already exists")
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : message.includes("Warning") || message.includes("Please")
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}
            >
              {message.includes("Failed") || message.includes("Error") || message.includes("cannot exceed") || message.includes("already exists") ? (
                <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              ) : message.includes("Warning") || message.includes("Please") ? (
                <svg className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              ) : message.includes("successfully") || message.includes("imported") ? (
                <svg className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              )}
              <span className="font-medium">{message}</span>
            </div>
          )}

          {/* Loading Indicator */}
          {loading && (
            <div className="mb-6 p-4 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                Processing your changelog...
              </div>
            </div>
          )}

          {/* Form */}
          <div className="space-y-6">
            {/* Version and Title */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Version</label>
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="e.g., v2.1.0"
                  maxLength={50}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 bg-white ${
                    version.length > 50 
                      ? 'border-red-300 focus:ring-red-500' 
                      : 'border-blue-100/20 focus:ring-blue-500'
                  }`}
                />
                <div className="flex justify-between items-center mt-1">
                  <p className="text-xs text-gray-500">
                    Version number (e.g., v2.1.0)
                  </p>
                  <span className={`text-xs ${
                    version.length > 50 
                      ? 'text-red-600' 
                      : version.length > 40 
                        ? 'text-yellow-600' 
                        : 'text-gray-600'
                  }`}>
                    {version.length}/50
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Major Performance Improvements"
                  maxLength={200}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 bg-white ${
                    title.length > 200 
                      ? 'border-red-300 focus:ring-red-500' 
                      : 'border-blue-100/20 focus:ring-blue-500'
                  }`}
                />
                <div className="flex justify-between items-center mt-1">
                  <p className="text-xs text-gray-500">
                    Changelog title
                  </p>
                  <span className={`text-xs ${
                    title.length > 200 
                      ? 'text-red-600' 
                      : title.length > 180 
                        ? 'text-yellow-600' 
                        : 'text-gray-600'
                  }`}>
                    {title.length}/200
                  </span>
                </div>
              </div>
            </div>

            {/* Markdown Editor */}
            <div>
              <label className="block text-sm font-medium mb-2">Changelog Content</label>
              <p className="text-xs text-gray-500 mb-3">
                Write your changelog in markdown format. Supports headers, lists, links, and more.
              </p>
              <MarkdownEditor value={content} onChange={setContent} />
            </div>

            {/* GitHub Import */}
            {!projects.find(p => p._id === selectedProjectId)?.githubRepoUrl && (
              <div className="pt-6 border-t border-blue-100/20">
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <strong>No GitHub integration configured.</strong> This project doesn't have a GitHub repository URL. 
                    To import releases from GitHub, please add a GitHub URL in{' '}
                    <a 
                      href={`/dashboard/projects/${selectedProjectId}`}
                      className="text-yellow-900 underline"
                    >
                      project settings
                    </a>
                  </p>
                </div>
              </div>
            )}

            {projects.find(p => p._id === selectedProjectId)?.githubRepoUrl && !githubToken && (
              <div className="pt-6 border-t border-blue-100/20">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Import from GitHub</h3>
                <Button
                  onClick={() => setGithubToken('placeholder')}
                  variant="outline"
                  className="border-blue-100/20 hover:bg-blue-50 w-full"
                >
                  <Github className="w-4 h-4 mr-2" />
                  Import from GitHub
                </Button>
              </div>
            )}

            {/* GitHub Token Input */}
            {githubToken && (
              <div className="pt-6 border-t border-blue-100/20">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Import from GitHub</h3>
                
                {/* Repository Info */}
                {projects.find(p => p._id === selectedProjectId)?.githubRepoUrl && (
                  <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-xs text-blue-600 font-medium">Repository</p>
                    <p className="text-sm text-blue-900 break-all">
                      {projects.find(p => p._id === selectedProjectId)?.githubRepoUrl}
                    </p>
                  </div>
                )}
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      GitHub Personal Access Token
                    </label>
                    <input
                      type="password"
                      value={githubToken === 'placeholder' ? '' : githubToken}
                      onChange={(e) => {
                        setGithubToken(e.target.value)
                        setImportError(null) // Clear error when user types
                      }}
                      placeholder="Enter your GitHub token"
                      className="w-full px-4 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      <a
                        href="https://github.com/settings/tokens/new"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline"
                      >
                        Create a token
                      </a>{' '}
                      with <code>public_repo</code> scope to import releases.{' '}
                      <a
                        href="/dashboard/docs#github-token-setup"
                        className="text-purple-600 hover:text-purple-800 underline font-medium"
                      >
                        View setup guide
                      </a>
                    </p>
                  </div>

                  {/* Error Message */}
                  {importError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                      <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <p className="text-sm text-red-700 font-medium">{importError}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      onClick={handleImportFromGitHub}
                      disabled={!githubToken || githubToken === 'placeholder' || importingReleases}
                      variant="outline"
                      className="flex-1 border-blue-100/20 hover:bg-blue-50"
                    >
                      <Github className="w-4 h-4 mr-2" />
                      {importingReleases ? 'Fetching Releases...' : 'Fetch Releases'}
                    </Button>
                    <Button
                      onClick={() => {
                        setGithubToken('')
                        setImportError(null)
                      }}
                      variant="outline"
                      className="border-gray-200 hover:bg-gray-50"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-blue-100/20">
              <Button
                onClick={handleSaveDraft}
                disabled={loading || !version || !title || !content || !selectedProjectId}
                variant="outline"
                className="border-blue-100/20 hover:bg-blue-50 bg-transparent w-full sm:w-auto"
              >
                <Save className="w-4 h-4 mr-2" />
                {loading ? "Saving..." : "Save Draft"}
              </Button>
              <Button
                onClick={handlePublish}
                disabled={loading || !version || !title || !content || !selectedProjectId}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
              >
                <Send className="w-4 h-4 mr-2" />
                {loading ? "Publishing..." : "Publish Changelog"}
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Release Selection Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 flex items-center justify-between p-6 border-b border-blue-100/20 bg-white">
              <div className="flex items-center gap-3">
                <Github className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-bold text-foreground">Select a Release to Import</h2>
              </div>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {releases.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No releases found in this repository</p>
              ) : (
                <div className="space-y-2">
                  {releases.map((release: any) => (
                    <button
                      key={release.id}
                      onClick={() => handleSelectRelease(release)}
                      className="w-full p-4 border border-blue-100/20 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-all text-left"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-foreground">{release.name || release.tag_name}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(release.published_at).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="text-blue-600">→</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
