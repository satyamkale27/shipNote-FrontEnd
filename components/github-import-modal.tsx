"use client"

import { useState } from "react"
import { X, Github, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface GitHubImportModalProps {
  isOpen: boolean
  onClose: () => void
  onImport: (data: { owner: string; repo: string; releaseTag: string; content: string }) => void
}

export function GitHubImportModal({ isOpen, onClose, onImport }: GitHubImportModalProps) {
  const [owner, setOwner] = useState("")
  const [repo, setRepo] = useState("")
  const [releaseTag, setReleaseTag] = useState("")
  const [loading, setLoading] = useState(false)
  const [releases, setReleases] = useState<any[]>([])
  const [error, setError] = useState("")

  const fetchReleases = async () => {
    if (!owner || !repo) {
      setError("Please enter owner and repository name")
      return
    }

    setLoading(true)
    setError("")
    try {
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/releases`)
      if (!response.ok) throw new Error("Repository not found")
      const data = await response.json()
      setReleases(data)
    } catch (err) {
      setError("Failed to fetch releases. Check the repository details.")
    } finally {
      setLoading(false)
    }
  }

  const handleImport = async () => {
    if (!releaseTag) {
      setError("Please select a release")
      return
    }

    const selectedRelease = releases.find((r) => r.tag_name === releaseTag)
    if (!selectedRelease) return

    // Strip out <img> tags from the content (GitHub images can't be displayed due to CORS)
    let content = selectedRelease.body || "";
    // Remove HTML img tags (including self-closing ones)
    content = content.replace(/<img[^>]*\/?>/gi, '');
    // Remove markdown image syntax as well
    content = content.replace(/!\[([^\]]*)\]\([^)]+\)/g, '');

    onImport({
      owner,
      repo,
      releaseTag,
      content: content.trim(),
    })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-blue-100/20">
          <div className="flex items-center gap-2">
            <Github className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
            <h2 className="text-base sm:text-lg font-bold">Import from GitHub</h2>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Repository Owner</label>
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="e.g., vercel"
              className="w-full px-3 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Repository Name</label>
            <input
              type="text"
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              placeholder="e.g., next.js"
              className="w-full px-3 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <Button
            onClick={fetchReleases}
            disabled={loading || !owner || !repo}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Fetching...
              </>
            ) : (
              "Fetch Releases"
            )}
          </Button>

          {releases.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-2">Select Release</label>
              <select
                value={releaseTag}
                onChange={(e) => setReleaseTag(e.target.value)}
                className="w-full px-3 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose a release...</option>
                {releases.map((release) => (
                  <option key={release.id} value={release.tag_name}>
                    {release.tag_name} - {new Date(release.published_at).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </div>
          )}

          {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</div>}
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row gap-3 p-4 sm:p-6 border-t border-blue-100/20">
          <Button variant="ghost" onClick={onClose} className="flex-1 w-full sm:w-auto">
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={!releaseTag}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto"
          >
            Import Release
          </Button>
        </div>
      </div>
    </div>
  )
}
