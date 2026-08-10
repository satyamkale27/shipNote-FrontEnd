"use client"

import { useState } from "react"
import { X, Github, Loader2, Check, ChevronRight, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"

interface GitHubImportFlowProps {
  isOpen: boolean
  onClose: () => void
  onImport: (data: { version: string; title: string; content: string; date: string }) => void
}

// Mock data for UI-only demonstration
const MOCK_REPOS = [
  { id: 1, name: "shipnote", owner: "shipnote-team", url: "https://github.com/shipnote-team/shipnote" },
  { id: 2, name: "next.js", owner: "vercel", url: "https://github.com/vercel/next.js" },
  { id: 3, name: "react", owner: "facebook", url: "https://github.com/facebook/react" },
]

const MOCK_RELEASES = {
  "shipnote-team/shipnote": [
    {
      id: 1,
      tag_name: "v2.1.0",
      name: "v2.1.0 - Performance Improvements",
      body: "## Features\n- Improved markdown editor performance\n- Faster GitHub API integration\n- Better error handling\n\n## Bug Fixes\n- Fixed changelog import issues\n- Resolved auto-sync delays",
      published_at: "2025-10-22T10:00:00Z",
    },
    {
      id: 2,
      tag_name: "v2.0.0",
      name: "v2.0.0 - Major Release",
      body: "## Breaking Changes\n- Updated API endpoints\n- New authentication flow\n\n## Features\n- Complete redesign\n- GitHub integration",
      published_at: "2025-10-15T10:00:00Z",
    },
    {
      id: 3,
      tag_name: "v1.9.5",
      name: "v1.9.5 - Bug Fixes",
      body: "## Bug Fixes\n- Fixed UI issues\n- Improved stability",
      published_at: "2025-10-08T10:00:00Z",
    },
  ],
  "vercel/next.js": [
    {
      id: 4,
      tag_name: "v15.0.0",
      name: "v15.0.0 - Next.js 15",
      body: "## Features\n- React 19 support\n- New App Router features",
      published_at: "2025-10-20T10:00:00Z",
    },
  ],
}

type Step = "oauth" | "repos" | "releases" | "preview"

export function GitHubImportFlow({ isOpen, onClose, onImport }: GitHubImportFlowProps) {
  const [step, setStep] = useState<Step>("oauth")
  const [isConnected, setIsConnected] = useState(false)
  const [selectedRepo, setSelectedRepo] = useState<string>("")
  const [selectedReleases, setSelectedReleases] = useState<string[]>([])
  const [previewData, setPreviewData] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleOAuthConnect = () => {
    setLoading(true)
    setTimeout(() => {
      setIsConnected(true)
      setLoading(false)
      setStep("repos")
    }, 1500)
  }

  const handleDisconnect = () => {
    setIsConnected(false)
    setSelectedRepo("")
    setSelectedReleases([])
    setStep("oauth")
  }

  const handleRepoSelect = (repoKey: string) => {
    setSelectedRepo(repoKey)
    setSelectedReleases([])
    setStep("releases")
  }

  const handleReleaseToggle = (tagName: string) => {
    setSelectedReleases((prev) => (prev.includes(tagName) ? prev.filter((t) => t !== tagName) : [...prev, tagName]))
  }

  const handleImportReleases = () => {
    if (selectedReleases.length === 0) return

    const releases = MOCK_RELEASES[selectedRepo as keyof typeof MOCK_RELEASES] || []
    const selectedData = releases.filter((r) => selectedReleases.includes(r.tag_name))

    if (selectedData.length === 1) {
      setPreviewData({
        version: selectedData[0].tag_name,
        title: selectedData[0].name,
        content: selectedData[0].body,
        date: new Date(selectedData[0].published_at).toLocaleDateString(),
      })
      setStep("preview")
    }
  }

  const handleFinalImport = () => {
    if (previewData) {
      onImport(previewData)
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-blue-100/20 bg-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg">
              <Github className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">Import from GitHub</h2>
              <p className="text-xs text-muted-foreground">
                {step === "oauth" && "Connect your GitHub account"}
                {step === "repos" && "Select a repository"}
                {step === "releases" && "Choose releases to import"}
                {step === "preview" && "Review and edit before importing"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Step 1: OAuth Connection */}
          {step === "oauth" && (
            <div className="space-y-4">
              <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border border-blue-100/20">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white rounded-lg">
                    <Github className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">Connect GitHub Account</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Authorize ShipNote to access your repositories and releases
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">This will allow you to:</p>
                <ul className="space-y-2">
                  {["View your repositories", "Access release information", "Auto-populate changelog data"].map(
                    (item) => (
                      <li key={item} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-green-600" />
                        <span className="text-foreground">{item}</span>
                      </li>
                    ),
                  )}
                </ul>
              </div>

              <Button
                onClick={handleOAuthConnect}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 h-10"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Github className="w-4 h-4 mr-2" />
                    Connect with GitHub
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Step 2: Repository Selection */}
          {step === "repos" && isConnected && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">
                  Connected as: <span className="font-semibold text-foreground">github-user</span>
                </p>
                <button
                  onClick={handleDisconnect}
                  className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <LogOut className="w-3 h-3" />
                  Disconnect
                </button>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">Your Repositories</label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {MOCK_REPOS.map((repo) => (
                    <button
                      key={repo.id}
                      onClick={() => handleRepoSelect(`${repo.owner}/${repo.name}`)}
                      className="w-full p-3 border border-blue-100/20 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-all text-left"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-foreground">{repo.name}</p>
                          <p className="text-xs text-muted-foreground">{repo.owner}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Release Selection with Checkboxes */}
          {step === "releases" && selectedRepo && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Repository</p>
                  <p className="font-semibold text-foreground">{selectedRepo}</p>
                </div>
                <button onClick={() => setStep("repos")} className="text-xs text-blue-600 hover:text-blue-700">
                  Change
                </button>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">Select Releases to Import</label>
                <div className="space-y-2 max-h-64 overflow-y-auto border border-blue-100/20 rounded-lg p-3 bg-blue-50/30">
                  {(MOCK_RELEASES[selectedRepo as keyof typeof MOCK_RELEASES] || []).map((release) => (
                    <label
                      key={release.id}
                      className="flex items-start gap-3 p-3 hover:bg-white rounded-lg cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedReleases.includes(release.tag_name)}
                        onChange={() => handleReleaseToggle(release.tag_name)}
                        className="mt-1 w-4 h-4 rounded border-blue-200 text-blue-600 focus:ring-blue-500"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-foreground text-sm">{release.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(release.published_at).toLocaleDateString()}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => setStep("repos")}
                  variant="outline"
                  className="flex-1 border-blue-100/20 hover:bg-blue-50"
                >
                  Back
                </Button>
                <Button
                  onClick={handleImportReleases}
                  disabled={selectedReleases.length === 0}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
                >
                  Continue
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Preview and Edit */}
          {step === "preview" && previewData && (
            <div className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Version</label>
                  <input
                    type="text"
                    value={previewData.version}
                    onChange={(e) => setPreviewData({ ...previewData, version: e.target.value })}
                    className="w-full px-3 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Title</label>
                  <input
                    type="text"
                    value={previewData.title}
                    onChange={(e) => setPreviewData({ ...previewData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Release Date</label>
                  <input
                    type="text"
                    value={previewData.date}
                    onChange={(e) => setPreviewData({ ...previewData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Content Preview</label>
                  <div className="p-3 bg-blue-50 border border-blue-100/20 rounded-lg max-h-40 overflow-y-auto">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{previewData.content}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => setStep("releases")}
                  variant="outline"
                  className="flex-1 border-blue-100/20 hover:bg-blue-50"
                >
                  Back
                </Button>
                <Button
                  onClick={handleFinalImport}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
                >
                  Import Release
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
