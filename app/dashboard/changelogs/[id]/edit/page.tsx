"use client"

import { useState, useEffect } from "react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { MarkdownEditor } from "@/components/markdown-editor"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Save, Loader2 } from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { apiClient, Changelog } from "@/lib/api"

interface ChangelogData {
  _id: string
  version: string
  title: string
  content: string
  project: string
}

export default function EditChangelogPage() {
  const params = useParams()
  const router = useRouter()
  const changelogId = params.id as string
  
  const [changelog, setChangelog] = useState<ChangelogData | null>(null)
  const [version, setVersion] = useState("")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    loadChangelog()
  }, [changelogId])

  const loadChangelog = async () => {
    try {
      setLoading(true)
      setError("")
      
      // Get all user changelogs to find the one we want to edit
      const allChangelogs = await apiClient.getAllUserChangelogs()
      
      // Find the changelog across all projects
      let foundChangelog: Changelog | null = null
      let projectId: string | null = null
      
      for (const project of allChangelogs.projects) {
        const changelog = project.changelogs.find(c => c._id === changelogId)
        if (changelog) {
          foundChangelog = changelog
          projectId = project._id
          break
        }
      }
      
      if (!foundChangelog || !projectId) {
        setError("Changelog not found")
        return
      }
      
      setChangelog({
        _id: foundChangelog._id,
        version: foundChangelog.version,
        title: foundChangelog.title || "",
        content: foundChangelog.content || "",
        project: projectId
      })
      
      console.log('Changelog loaded:', {
        _id: foundChangelog._id,
        projectId,
        projectIdType: typeof projectId
      })
      
      setVersion(foundChangelog.version)
      setTitle(foundChangelog.title || "")
      setContent(foundChangelog.content || "")
      
    } catch (err: any) {
      console.error('Error loading changelog:', err)
      setError(err.response?.data?.message || 'Failed to load changelog')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!version || !title || !content) {
      setError("Please fill in all fields")
      return
    }

    if (!changelog) {
      setError("Changelog data not loaded")
      return
    }

    try {
      setSaving(true)
      setError("")
      setSuccess("")
      
      const updateData = {
        version,
        title,
        content,
        categorizedEntries: {
          features: [],
          bugFixes: [],
          breaking: [],
          documentation: [],
          other: []
        }
      }
      
      console.log('Updating changelog:', {
        projectId: changelog.project,
        changelogId,
        updateData
      })
      
      await apiClient.updateChangelog(changelog.project, changelogId, updateData)
      
      setSuccess("Changelog updated successfully!")
      
      // Redirect to changelog view after a short delay
      setTimeout(() => {
        router.push(`/dashboard/changelogs/${changelogId}`)
      }, 1500)
      
    } catch (err: any) {
      console.error('Error updating changelog:', err)
      console.error('Error response:', err.response?.data)
      console.error('Error status:', err.response?.status)
      setError(err.response?.data?.message || err.message || 'Failed to update changelog')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex flex-col lg:flex-row min-h-screen bg-white">
          <DashboardSidebar />
          <main className="flex-1 flex items-center justify-center pt-16 lg:pt-0">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-sm sm:text-base text-muted-foreground">Loading changelog...</p>
            </div>
          </main>
        </div>
      </ProtectedRoute>
    )
  }

  if (error && !changelog) {
    return (
      <ProtectedRoute>
        <div className="flex flex-col lg:flex-row min-h-screen bg-white">
          <DashboardSidebar />
          <main className="flex-1 flex items-center justify-center pt-16 lg:pt-0 p-4">
            <div className="text-center w-full max-w-md">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 sm:p-6">
                <h2 className="text-base sm:text-lg font-semibold text-red-800 mb-2">Error Loading Changelog</h2>
                <p className="text-sm sm:text-base text-red-600 mb-4">{error}</p>
                <Button onClick={loadChangelog} variant="outline" className="border-red-200 text-red-600 hover:text-red-700">
                  Try Again
                </Button>
              </div>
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
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
            {/* Header */}
            <div className="mb-6 sm:mb-8">
              <Link href={`/dashboard/changelogs/${changelogId}`}>
                <Button variant="ghost" className="mb-4 text-blue-600 hover:text-blue-700 hover:bg-blue-50 text-sm sm:text-base">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Changelog
                </Button>
              </Link>

              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Edit Changelog</h1>
              <p className="text-sm sm:text-base text-muted-foreground">Update the changelog details and content</p>
            </div>

            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 rounded-lg bg-green-50 text-green-700 border border-green-200">
                {success}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 rounded-lg bg-red-50 text-red-700 border border-red-200">
                {error}
              </div>
            )}

            {/* Form */}
            <div className="space-y-4 sm:space-y-6">
              {/* Version and Title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Version</label>
                  <input
                    type="text"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    className="w-full px-4 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    placeholder="e.g., v2.1.0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    placeholder="e.g., Major Performance Improvements"
                  />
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

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-blue-100/20">
                <Link href={`/dashboard/changelogs/${changelogId}`} className="flex-1">
                  <Button variant="outline" className="w-full border-blue-100/20 hover:bg-blue-50 bg-transparent">
                    Cancel
                  </Button>
                </Link>
                <Button
                  onClick={handleSave}
                  disabled={saving || !version || !title || !content}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
