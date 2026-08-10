"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { 
  Bold, 
  Italic, 
  Code, 
  List, 
  ListOrdered, 
  Quote, 
  Link, 
  Heading1, 
  Heading2, 
  Heading3,
  Eye,
  Edit3
} from "lucide-react"
import ReactMarkdown from 'react-markdown'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

export function EnhancedMarkdownEditor({ 
  value, 
  onChange, 
  placeholder = "Write your changelog content in markdown...",
  className = ""
}: MarkdownEditorProps) {
  const [showPreview, setShowPreview] = useState(false)

  const insertText = (before: string, after: string = '', placeholder: string = '') => {
    const textarea = document.querySelector('textarea') as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = value.substring(start, end)
    const replacement = selectedText || placeholder

    const newValue = 
      value.substring(0, start) + 
      before + replacement + after + 
      value.substring(end)

    onChange(newValue)
    
    // Focus back to textarea and set cursor position
    setTimeout(() => {
      textarea.focus()
      const newCursorPos = start + before.length + replacement.length + after.length
      textarea.setSelectionRange(newCursorPos, newCursorPos)
    }, 0)
  }

  const toolbarButtons = [
    {
      icon: Heading1,
      label: "H1",
      action: () => insertText("# ", "", "Heading 1"),
      shortcut: "Ctrl+1"
    },
    {
      icon: Heading2,
      label: "H2", 
      action: () => insertText("## ", "", "Heading 2"),
      shortcut: "Ctrl+2"
    },
    {
      icon: Heading3,
      label: "H3",
      action: () => insertText("### ", "", "Heading 3"),
      shortcut: "Ctrl+3"
    },
    {
      icon: Bold,
      label: "Bold",
      action: () => insertText("**", "**", "bold text"),
      shortcut: "Ctrl+B"
    },
    {
      icon: Italic,
      label: "Italic",
      action: () => insertText("*", "*", "italic text"),
      shortcut: "Ctrl+I"
    },
    {
      icon: Code,
      label: "Code",
      action: () => insertText("`", "`", "code"),
      shortcut: "Ctrl+`"
    },
    {
      icon: List,
      label: "List",
      action: () => insertText("- ", "", "list item"),
      shortcut: "Ctrl+Shift+L"
    },
    {
      icon: ListOrdered,
      label: "Numbered List",
      action: () => insertText("1. ", "", "numbered item"),
      shortcut: "Ctrl+Shift+O"
    },
    {
      icon: Quote,
      label: "Quote",
      action: () => insertText("> ", "", "quote text"),
      shortcut: "Ctrl+Shift+Q"
    },
    {
      icon: Link,
      label: "Link",
      action: () => insertText("[", "](url)", "link text"),
      shortcut: "Ctrl+K"
    }
  ]

  return (
    <div className={`border border-blue-100/20 rounded-lg bg-white ${className}`}>
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 border-b border-blue-100/20 bg-gray-50/50">
        <div className="flex items-center gap-1">
          {toolbarButtons.map((button, index) => {
            const Icon = button.icon
            return (
              <Button
                key={index}
                variant="ghost"
                size="sm"
                onClick={button.action}
                className="h-8 w-8 p-0 hover:bg-blue-100/50 text-gray-600 hover:text-blue-600"
                title={`${button.label} (${button.shortcut})`}
              >
                <Icon className="w-4 h-4" />
              </Button>
            )
          })}
        </div>
        
        <div className="flex items-center gap-1">
          <Button
            variant={!showPreview ? "default" : "ghost"}
            size="sm"
            onClick={() => setShowPreview(false)}
            className={`h-8 px-3 ${!showPreview ? 'bg-blue-600 text-white hover:bg-blue-700' : 'text-gray-600 hover:text-blue-600 hover:bg-blue-100/50'}`}
          >
            <Edit3 className="w-4 h-4 mr-1" />
            Edit
          </Button>
          <Button
            variant={showPreview ? "default" : "ghost"}
            size="sm"
            onClick={() => setShowPreview(true)}
            className={`h-8 px-3 ${showPreview ? 'bg-blue-600 text-white hover:bg-blue-700' : 'text-gray-600 hover:text-blue-600 hover:bg-blue-100/50'}`}
          >
            <Eye className="w-4 h-4 mr-1" />
            Preview
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="relative">
        {showPreview ? (
          <div className="p-4 min-h-[300px] prose prose-sm max-w-none">
            {value ? (
              <ReactMarkdown>{value}</ReactMarkdown>
            ) : (
              <div className="text-gray-400 italic">No content to preview</div>
            )}
          </div>
        ) : (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full p-4 min-h-[300px] border-0 resize-none focus:outline-none focus:ring-0 text-sm leading-relaxed"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace' }}
          />
        )}
      </div>
    </div>
  )
}
