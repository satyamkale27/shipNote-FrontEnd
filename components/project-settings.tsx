"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { apiClient, Project } from "@/lib/api"
import { config } from "@/lib/config"
import { ArrowLeft, Github, Key, Mail, Settings, Copy, Check, AlertCircle, Eye, EyeOff, Trash2, Edit2, Save, X } from "lucide-react"

interface ProjectSettingsProps {
  projectId: string
}

export function ProjectSettings({ projectId }: ProjectSettingsProps) {
  const router = useRouter()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copiedWebhookUrl, setCopiedWebhookUrl] = useState(false)
  const [copiedWebhookSecret, setCopiedWebhookSecret] = useState(false)
  const [showWebhookSecret, setShowWebhookSecret] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [webhookSecret, setWebhookSecret] = useState<string | null>(null)
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [editingGitHubUrl, setEditingGitHubUrl] = useState(false)
  const [githubUrlInput, setGithubUrlInput] = useState("")
  const [savingGitHubUrl, setSavingGitHubUrl] = useState(false)
  const [githubUrlError, setGithubUrlError] = useState<string | null>(null)

  useEffect(() => {
    const loadProject = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const currentProject = await apiClient.getProject(projectId)
        setProject(currentProject)
      } catch (err) {
        console.error('Failed to load project:', err)
        
        let errorMessage = 'Unable to load project details'
        if (err instanceof Error) {
          if (err.message.includes('401') || err.message.includes('Unauthorized')) {
            errorMessage = 'Please log in to view project details'
          } else if (err.message.includes('404') || err.message.includes('not found')) {
            errorMessage = 'Project not found'
          } else if (err.message.includes('403') || err.message.includes('Forbidden')) {
            errorMessage = 'You do not have permission to view this project'
          } else if (err.message.includes('Network') || err.message.includes('fetch')) {
            errorMessage = 'Unable to connect to the server. Please check your connection.'
          } else {
            errorMessage = `Error: ${err.message}`
          }
        }
        
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    loadProject()
  }, [projectId])

  const handleDelete = async () => {
    if (!project) return

    setIsDeleting(true)
    setDeleteError(null)

    try {
      await apiClient.deleteProject(projectId)
      router.push('/dashboard/projects')
    } catch (error) {
      console.error('Failed to delete project:', error)
      setDeleteError('Failed to delete project. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleRegenerateWebhookSecret = async () => {
    if (!project) return

    setIsRegenerating(true)
    setError(null)

    try {
      const { webhookSecret: newSecret } = await apiClient.regenerateWebhookSecret(projectId)
      setWebhookSecret(newSecret)
      setCopiedWebhookSecret(false)
      setShowWebhookSecret(true)
      
      // Update the project state with new secret
      setProject({ ...project, githubWebhookSecret: newSecret })
    } catch (err) {
      console.error('Failed to regenerate webhook secret:', err)
      setError('Failed to regenerate webhook secret. Please try again.')
    } finally {
      setIsRegenerating(false)
    }
  }

  const validateGitHubUrl = (url: string): boolean => {
    if (!url.trim()) return true // Empty is valid (removing GitHub integration)
    const githubUrlPattern = /^https?:\/\/(www\.)?github\.com\/[\w\-\.]+\/[\w\-\.]+(\/)?$/
    return githubUrlPattern.test(url.trim())
  }

  const handleStartEditGitHubUrl = () => {
    setEditingGitHubUrl(true)
    setGithubUrlInput(project?.githubRepoUrl || "")
    setGithubUrlError(null)
  }

  const handleCancelEditGitHubUrl = () => {
    setEditingGitHubUrl(false)
    setGithubUrlInput("")
    setGithubUrlError(null)
  }

  const handleSaveGitHubUrl = async () => {
    if (!project) return

    const urlToSave = githubUrlInput.trim()
    
    if (urlToSave && !validateGitHubUrl(urlToSave)) {
      setGithubUrlError('Invalid GitHub repository URL. Please use format: https://github.com/owner/repo')
      return
    }

    setSavingGitHubUrl(true)
    setGithubUrlError(null)

    try {
      const updatedProject = await apiClient.updateProject(projectId, {
        githubRepoUrl: urlToSave || undefined
      })
      
      setProject(updatedProject)
      setEditingGitHubUrl(false)
      setGithubUrlInput("")
    } catch (err) {
      console.error('Failed to update GitHub repository URL:', err)
      let errorMessage = 'Failed to update GitHub repository URL. Please try again.'
      if (err instanceof Error) {
        if (err.message.includes('401') || err.message.includes('Unauthorized')) {
          errorMessage = 'Please log in to update project settings'
        } else if (err.message.includes('404') || err.message.includes('not found')) {
          errorMessage = 'Project not found'
        } else if (err.message.includes('Network') || err.message.includes('fetch')) {
          errorMessage = 'Unable to connect to the server. Please check your connection.'
        } else {
          errorMessage = `Error: ${err.message}`
        }
      }
      setGithubUrlError(errorMessage)
    } finally {
      setSavingGitHubUrl(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading project...</p>
        </div>
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Project Not Found</h1>
            <p className="text-muted-foreground mt-1">The requested project could not be found</p>
          </div>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">{project.name}</h1>
          <p className="text-muted-foreground mt-1">Project settings and configuration</p>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Basic Information */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-200 mb-6">
            <Settings className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Basic Information</h2>
          </div>
          
          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Project Name</label>
              <p className="text-gray-700">{project.name}</p>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold text-gray-900">GitHub Repository</label>
                {!editingGitHubUrl && (
                  <Button
                    onClick={handleStartEditGitHubUrl}
                    variant="outline"
                    size="sm"
                    className="border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg text-xs px-3 py-1.5 flex items-center gap-1"
                  >
                    <Edit2 className="w-3 h-3" />
                    {project.githubRepoUrl ? 'Edit' : 'Add'}
                  </Button>
                )}
              </div>
              
              {editingGitHubUrl ? (
                <div className="space-y-3">
                  <div>
                    <input
                      type="text"
                      value={githubUrlInput}
                      onChange={(e) => setGithubUrlInput(e.target.value)}
                      placeholder="https://github.com/owner/repo"
                      className="w-full px-3 py-2 border border-blue-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Format: https://github.com/owner/repository-name (leave empty to remove GitHub integration)
                    </p>
                  </div>
                  {githubUrlError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-red-700">{githubUrlError}</p>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSaveGitHubUrl}
                      disabled={savingGitHubUrl}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-lg text-sm px-4 py-2 flex items-center gap-2 disabled:opacity-50"
                    >
                      {savingGitHubUrl ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-3 h-3" />
                          Save
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={handleCancelEditGitHubUrl}
                      disabled={savingGitHubUrl}
                      variant="outline"
                      className="border border-gray-200 rounded-lg text-sm px-4 py-2 flex items-center gap-2"
                    >
                      <X className="w-3 h-3" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : project.githubRepoUrl ? (
                <div className="flex items-center gap-2">
                  <Github className="w-4 h-4 text-gray-500" />
                  <a
                    href={project.githubRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    {project.githubRepoUrl}
                  </a>
                </div>
              ) : (
                <p className="text-gray-500 text-sm italic">No GitHub repository configured</p>
              )}
            </div>
          </div>
        </div>

        {/* GitHub Integration */}
        {project.githubRepoUrl ? (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-200 mb-6">
              <Github className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">GitHub Integration</h2>
            </div>
            
            <div className="space-y-4">
            {project.githubRepoUrl && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">GitHub Webhook URL</label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2 bg-gray-100 rounded-lg text-sm font-mono text-gray-800 break-all min-w-0">
                      {`${config.backendUrl}/api/webhooks/github/${project.apiKey}`}
                    </code>
                    <Button
                      onClick={() => {
                        const webhookUrl = `${config.backendUrl}/api/webhooks/github/${project.apiKey}`;
                        navigator.clipboard.writeText(webhookUrl)
                        setCopiedWebhookUrl(true)
                        setTimeout(() => setCopiedWebhookUrl(false), 2000)
                      }}
                      variant="outline"
                      className="border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg px-4 py-2 shrink-0"
                    >
                      {copiedWebhookUrl ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Configure this URL in your GitHub repository webhook settings to auto-sync releases
                  </p>
                  <p className="text-xs text-amber-600 mt-1">
                    For production, set NEXT_PUBLIC_BACKEND_URL environment variable to your deployed backend URL
                  </p>
                </div>

                {project.githubWebhookSecret && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">GitHub Webhook Secret</label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 px-3 py-2 bg-gray-100 rounded-lg text-sm font-mono text-gray-800 truncate">
                        {showWebhookSecret ? project.githubWebhookSecret : '•'.repeat(20)}
                      </code>
                      <Button
                        onClick={() => setShowWebhookSecret(!showWebhookSecret)}
                        variant="outline"
                        className="border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg px-4 py-2 shrink-0"
                        title={showWebhookSecret ? 'Hide Webhook Secret' : 'Show Webhook Secret'}
                      >
                        {showWebhookSecret ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        onClick={() => {
                          navigator.clipboard.writeText(project.githubWebhookSecret!)
                          setCopiedWebhookSecret(true)
                          setTimeout(() => setCopiedWebhookSecret(false), 2000)
                        }}
                        variant="outline"
                        className="border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg px-4 py-2 shrink-0"
                      >
                        {copiedWebhookSecret ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Configure this secret in the "Secret" field of your GitHub webhook settings for signature verification
                    </p>
                  </div>
                )}
              </>
            )}
            
            {webhookSecret && (
              <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5 text-blue-600" />
                  <label className="block text-sm font-semibold text-blue-900">New Webhook Secret</label>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm font-mono text-blue-900 break-all min-w-0">
                    {webhookSecret}
                  </code>
                  <Button
                    onClick={() => {
                      navigator.clipboard.writeText(webhookSecret)
                      setCopiedWebhookSecret(true)
                      setTimeout(() => setCopiedWebhookSecret(false), 2000)
                    }}
                    variant="outline"
                    className="border border-blue-200 text-blue-700 hover:bg-blue-50 rounded-lg px-4 py-2 shrink-0"
                  >
                    {copiedWebhookSecret ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-blue-700 mt-2">
                  ⚠️ Copy this secret and update your GitHub webhook configuration with this new secret
                </p>
              </div>
            )}
            
            <div className="mt-4">
              <Button
                onClick={handleRegenerateWebhookSecret}
                disabled={isRegenerating}
                variant="outline"
                className="border border-amber-300 text-amber-700 hover:bg-amber-50 rounded-lg px-4 py-2"
              >
                {isRegenerating ? 'Regenerating...' : 'Regenerate Webhook Secret'}
              </Button>
            </div>

            {/* Setup Guide Link */}
            <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg mt-6">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 mb-1">
                    Need help setting up webhooks?
                  </p>
                  <p className="text-sm text-gray-700 mb-2">
                    Follow our step-by-step guide to configure GitHub webhooks with proper permissions and event settings.
                  </p>
                  <a
                    href="/dashboard/docs#github-webhook-integration"
                    className="inline-flex items-center gap-1 text-sm font-medium text-purple-600 hover:text-purple-800 underline"
                  >
                    View Webhook Setup Guide
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-200 mb-6">
              <Github className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">GitHub Integration</h2>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-amber-800 font-medium mb-1">
                    No GitHub repository configured
                  </p>
                  <p className="text-sm text-amber-700">
                    To enable auto-sync from GitHub releases, add a GitHub repository URL in the Basic Information section above.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900 mb-1">
                      Learn how to set up GitHub webhooks
                    </p>
                    <p className="text-sm text-gray-700 mb-2">
                      Once you add a GitHub repository URL, you'll need to configure webhooks. View our comprehensive guide for step-by-step instructions.
                    </p>
                    <a
                      href="/dashboard/docs#github-webhook-integration"
                      className="inline-flex items-center gap-1 text-sm font-medium text-purple-600 hover:text-purple-800 underline"
                    >
                      View Webhook Setup Guide
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Email Notifications */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-200 mb-6">
            <Mail className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Email Notifications</h2>
            <span className="ml-auto text-xs font-semibold uppercase tracking-wide text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1">
              Coming soon
            </span>
          </div>
          
          <div className="space-y-4 opacity-60">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={false}
                disabled
                className="w-4 h-4 text-blue-600 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-900">
                Enable email notifications for new changelogs
              </span>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Email Recipients</label>
              <p className="text-sm text-gray-500">
                Email notifications and recipients will be available soon.
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <Button
            onClick={() => router.push('/dashboard/projects')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-lg font-medium px-6 py-2"
          >
            Back to Projects
          </Button>
          <Button
            onClick={() => router.push(`/dashboard/changelogs?project=${project._id}`)}
            variant="outline"
            className="border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium px-6 py-2"
          >
            View Changelogs
          </Button>
          <Button
            onClick={() => setShowDeleteModal(true)}
            variant="outline"
            className="border border-red-300 text-red-600 hover:bg-red-50 rounded-lg font-medium px-6 py-2"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Project
          </Button>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Delete Project</h3>
                  <p className="text-sm text-gray-600 mb-6 break-words">
                    Are you sure you want to delete <span className="font-semibold text-gray-900 break-words" title={project.name}>{project.name}</span>? This action cannot be undone and will permanently delete all associated changelogs.
                  </p>
                  {deleteError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex items-start gap-3">
                      <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <p className="text-sm text-red-700 font-medium">{deleteError}</p>
                    </div>
                  )}
                  <div className="flex gap-3">
                    <Button
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="bg-red-600 text-white hover:bg-red-700 rounded-lg font-medium px-6 py-2 flex-1"
                    >
                      {isDeleting ? 'Deleting...' : 'Delete Project'}
                    </Button>
                    <Button
                      onClick={() => setShowDeleteModal(false)}
                      disabled={isDeleting}
                      variant="outline"
                      className="border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium px-6 py-2 flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
