"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { apiClient, CreateProjectData } from "@/lib/api"
import { config } from "@/lib/config"
import { ArrowLeft, Github, Mail, Settings, CheckCircle, AlertCircle, Copy } from "lucide-react"

export function NewProjectForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [createdProject, setCreatedProject] = useState<any>(null)

  const [formData, setFormData] = useState<CreateProjectData>({
    name: "",
    githubRepoUrl: "",
    emailNotifications: {
      enabled: false,
      recipients: []
    }
  })

  const [enableGitHubSync, setEnableGitHubSync] = useState(false)

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const validateGitHubUrl = (url: string): boolean => {
    const githubUrlPattern = /^https:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+(\/)?$/
    return githubUrlPattern.test(url)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Validate GitHub URL if auto-sync is enabled and URL is provided
      if (enableGitHubSync && formData.githubRepoUrl) {
        if (!validateGitHubUrl(formData.githubRepoUrl)) {
          setError('Please enter a valid GitHub repository URL (e.g., https://github.com/username/repository)')
          setLoading(false)
          return
        }
      }

      // Only include GitHub URL if auto-sync is enabled and URL is provided
      const projectData: CreateProjectData = {
        name: formData.name,
        emailNotifications: {
          enabled: false,
          recipients: []
        }
      }
      
      // Only add githubRepoUrl if the checkbox is enabled and URL is provided
      if (enableGitHubSync && formData.githubRepoUrl) {
        projectData.githubRepoUrl = formData.githubRepoUrl
      }
      
      console.log('Creating project with data:', projectData)
      const project = await apiClient.createProject(projectData)
      console.log('Project created successfully:', project)
      
      setCreatedProject(project)
      setSuccess(true)
    } catch (err) {
      console.error('Failed to create project:', err)
      
      let errorMessage = 'Unable to create project at this time'
      if (err instanceof Error) {
        if (err.message.includes('409') || err.message.includes('already exists')) {
          errorMessage = 'A project with this name already exists'
        } else if (err.message.includes('400') || err.message.includes('required')) {
          errorMessage = 'Please fill in all required fields'
        } else if (err.message.includes('401') || err.message.includes('Unauthorized')) {
          errorMessage = 'Please log in to create a project'
        } else if (err.message.includes('Network') || err.message.includes('fetch')) {
          errorMessage = 'Unable to connect to the server. Please check your connection.'
        } else if (err.message.includes('422') || err.message.includes('validation')) {
          errorMessage = err.message
        } else {
          errorMessage = `Error: ${err.message}`
        }
      }
      
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  if (success && createdProject) {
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
            <h1 className="text-3xl font-bold text-foreground">Project Created!</h1>
            <p className="text-muted-foreground mt-1">Your new project is ready to use</p>
          </div>
        </div>

        {/* Success Card */}
        <div className="bg-white border border-green-200 rounded-xl p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">{createdProject.name}</h2>
              <p className="text-gray-600 mb-4">Your project has been created successfully and is ready to use.</p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-gray-700">Project ID:</span>
                  <code className="px-2 py-1 bg-gray-100 rounded text-gray-800">{createdProject.id}</code>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-gray-700">Slug:</span>
                  <code className="px-2 py-1 bg-gray-100 rounded text-gray-800">{createdProject.slug}</code>
                </div>
                {enableGitHubSync && createdProject.githubRepoUrl && (
                  <>
                    <div className="flex items-center gap-2 text-sm">
                      <Github className="w-4 h-4 text-gray-500" />
                      <span className="font-medium text-gray-700">GitHub:</span>
                      <a
                        href={createdProject.githubRepoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800"
                      >
                        {createdProject.githubRepoUrl.replace('https://github.com/', '')}
                      </a>
                    </div>
                    {createdProject.githubWebhookSecret && (
                      <div className="space-y-3 mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <h4 className="font-semibold text-blue-900">GitHub Webhook Setup</h4>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="font-medium text-blue-800">Webhook URL:</span>
                            <div className="flex items-center gap-2 mt-1">
                              <code className="flex-1 px-2 py-1 bg-white rounded border text-blue-700 text-xs">
                                {`${config.backendUrl}/api/webhooks/github/${createdProject.apiKey}`}
                              </code>
                              <Button
                                onClick={() => {
                                  const webhookUrl = `${config.backendUrl}/api/webhooks/github/${createdProject.apiKey}`
                                  navigator.clipboard.writeText(webhookUrl)
                                }}
                                variant="outline"
                                size="sm"
                                className="px-2 py-1"
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          <div>
                            <span className="font-medium text-blue-800">Webhook Secret:</span>
                            <div className="flex items-center gap-2 mt-1">
                              <code className="flex-1 px-2 py-1 bg-white rounded border text-blue-700 text-xs font-mono">
                                {createdProject.githubWebhookSecret}
                              </code>
                              <Button
                                onClick={() => navigator.clipboard.writeText(createdProject.githubWebhookSecret)}
                                variant="outline"
                                size="sm"
                                className="px-2 py-1"
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                          <div className="text-xs text-blue-700 mt-2">
                            <p className="font-medium mb-2">Setup Instructions:</p>
                            <p>1. Go to your GitHub repository settings</p>
                            <p>2. Navigate to Webhooks → Add webhook</p>
                            <p>3. Use the URL and secret above</p>
                            <p>4. Select "Releases" events and save</p>
                            <p className="mt-2 font-medium">Or test directly:</p>
                            <a 
                              href={`${config.backendUrl}/api/webhooks/github/${createdProject.apiKey}/test`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 underline"
                            >
                              Open test endpoint in new tab →
                            </a>
                          </div>
                      </div>
                    )}
                  </>
                )}
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-gray-700">Auto-Sync:</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  enableGitHubSync ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {enableGitHubSync ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              
              {!enableGitHubSync && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    💡 You can add GitHub integration later in project settings to enable auto-sync from releases.
                  </p>
                </div>
              )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button
            onClick={() => router.push(`/dashboard/projects/${createdProject.id}`)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-lg font-medium px-6 py-2"
          >
            View Project
          </Button>
          <Button
            onClick={() => router.push(`/dashboard/changelogs/new?project=${createdProject.id}`)}
            variant="outline"
            className="border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium px-6 py-2"
          >
            Create First Changelog
          </Button>
          <Button
            onClick={() => router.push('/dashboard')}
            variant="outline"
            className="border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium px-6 py-2"
          >
            Go to Dashboard
          </Button>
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
          <h1 className="text-3xl font-bold text-foreground">Create New Project</h1>
          <p className="text-muted-foreground mt-1">Set up a new project to start tracking changelogs</p>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      )}

      {/* Form */}
      <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
              <Settings className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">Basic Information</h2>
            </div>

            <div className="grid gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Project Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., My Awesome App"
                  maxLength={50}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  This will be used to generate a unique project slug (2-50 characters)
                  {formData.name.length > 0 && (
                    <span className={`ml-2 ${
                      formData.name.trim().length < 2 || formData.name.length > 50 
                        ? 'text-red-600' 
                        : 'text-gray-600'
                    }`}>
                      {formData.name.length}/50
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* GitHub Integration */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
              <Github className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">GitHub Integration</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="enableGitHubSync"
                  checked={enableGitHubSync}
                  onChange={(e) => setEnableGitHubSync(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="enableGitHubSync" className="text-sm font-medium text-gray-900">
                  Enable Auto-Sync from GitHub Releases
                </label>
              </div>
              <p className="text-xs text-gray-500 ml-7">
                Automatically create changelogs when new releases are published on GitHub
              </p>

              {enableGitHubSync && (
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    GitHub Repository URL *
                  </label>
                  <div className="relative">
                    <Github className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="url"
                      value={formData.githubRepoUrl}
                      onChange={(e) => handleInputChange('githubRepoUrl', e.target.value)}
                      placeholder="https://github.com/username/repository"
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 ${
                        enableGitHubSync && formData.githubRepoUrl && !validateGitHubUrl(formData.githubRepoUrl)
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-300'
                      }`}
                      required={enableGitHubSync}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    This will be used for webhook integration and release tracking
                  </p>
                  {enableGitHubSync && formData.githubRepoUrl && !validateGitHubUrl(formData.githubRepoUrl) && (
                    <p className="text-xs text-red-600 mt-1">
                      Please enter a valid GitHub repository URL
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Email Notifications */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
              <Mail className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">Email Notifications</h2>
              <span className="ml-auto text-xs font-semibold uppercase tracking-wide text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1">
                Coming soon
              </span>
            </div>

            <div className="space-y-4 opacity-60 pointer-events-none select-none">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="emailEnabled"
                  checked={false}
                  disabled
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="emailEnabled" className="text-sm font-medium text-gray-900">
                  Enable email notifications for new changelogs
                </label>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-900">
                  Email Recipients
                </label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value=""
                    disabled
                    placeholder="Coming soon"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 placeholder-gray-400 cursor-not-allowed"
                  />
                  <Button
                    type="button"
                    disabled
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg opacity-50 cursor-not-allowed"
                  >
                    Add
                  </Button>
                </div>
                <p className="text-sm text-gray-500">
                  Email notifications and recipients will be available soon.
                </p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-6 border-t border-gray-200">
            <Button
              type="submit"
              disabled={loading || !formData.name}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-lg font-medium px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Project...' : 'Create Project'}
            </Button>
            <Button
              type="button"
              onClick={() => router.back()}
              variant="outline"
              className="border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium px-8 py-3"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
