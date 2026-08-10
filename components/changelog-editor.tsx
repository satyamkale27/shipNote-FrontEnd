"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X, Save } from "lucide-react"

interface ChangelogEditorProps {
  initialVersion?: string
  initialContent?: string
  onSave: (version: string, content: string) => void
  onCancel: () => void
}

export function ChangelogEditor({ initialVersion = "", initialContent = "", onSave, onCancel }: ChangelogEditorProps) {
  const [version, setVersion] = useState(initialVersion)
  const [content, setContent] = useState(initialContent)
  const [contentError, setContentError] = useState("")

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value
    setContent(newContent)
    
    // Clear error when content is within limit
    if (newContent.length <= 125000) {
      setContentError("")
    }
  }

  const handleSave = () => {
    if (!version.trim()) {
      alert("Please enter a version number")
      return
    }
    if (!content.trim()) {
      alert("Please enter changelog content")
      return
    }
    if (content.length > 125000) {
      setContentError("Changelog content cannot exceed 125,000 characters")
      return
    }
    onSave(version, content)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-blue-100/20 p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">
            {initialVersion ? "Edit Changelog" : "Create New Changelog"}
          </h2>
          <button onClick={onCancel} className="p-2 hover:bg-blue-50 rounded-lg transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Version Input */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Version Number</label>
            <Input
              type="text"
              placeholder="e.g., v2.1.0"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              className="w-full px-4 py-2 border border-blue-100/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Markdown Editor */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Changelog Content (Markdown)</label>
            <textarea
              value={content}
              onChange={handleContentChange}
              placeholder="# Features&#10;- New feature 1&#10;- New feature 2&#10;&#10;# Bug Fixes&#10;- Fixed bug 1"
              className={`w-full h-64 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 font-mono text-sm resize-none ${
                contentError 
                  ? 'border-red-300 focus:ring-red-500' 
                  : 'border-blue-100/20 focus:ring-blue-500'
              }`}
            />
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs text-muted-foreground">
                Supports Markdown formatting: # Headers, **bold**, *italic*, - lists, etc.
              </p>
              <span className={`text-xs ${
                content.length > 125000 
                  ? 'text-red-600' 
                  : content.length > 100000 
                    ? 'text-yellow-600' 
                    : 'text-gray-600'
              }`}>
                {content.length.toLocaleString()}/125,000
              </span>
            </div>
            {contentError && (
              <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-red-700 font-medium">{contentError}</p>
              </div>
            )}
          </div>

          {/* Preview */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Preview</label>
            <div className="bg-blue-50 border border-blue-100/20 rounded-lg p-4 min-h-32 prose prose-sm max-w-none">
              <div className="text-sm text-foreground whitespace-pre-wrap break-words">
                {content || "Preview will appear here..."}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-blue-100/20 p-6 flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={onCancel}
            className="px-6 py-2 border border-blue-100/20 text-foreground hover:bg-blue-50 rounded-lg font-medium bg-transparent"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={content.length > 125000}
            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-lg font-medium flex items-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            Save Changelog
          </Button>
        </div>
      </div>
    </div>
  )
}
