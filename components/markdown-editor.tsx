"use client"

import { useState, useEffect } from "react"
import { Eye, Code, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function MarkdownEditor({ value, onChange, placeholder }: MarkdownEditorProps) {
  const [preview, setPreview] = useState(false)
  const [copied, setCopied] = useState(false)
  const [copiedBlockId, setCopiedBlockId] = useState<string | null>(null)

  const insertMarkdown = (before: string, after = "") => {
    const textarea = document.getElementById("markdown-input") as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = value.substring(start, end) || "text"
    const newValue = value.substring(0, start) + before + selectedText + after + value.substring(end)

    onChange(newValue)
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length)
    }, 0)
  }

  const renderMarkdown = (md: string) => {
    // Process in correct order to avoid conflicts
    let html = md;
    
    // 1. Code blocks first - use placeholders to protect from line processing
    let codeBlockCounter = 0;
    const codeBlocks: { [key: string]: string } = {};
    
    html = html.replace(
      /```([\s\S]*?)```/g,
      (match, code) => {
        const blockId = `code-${Date.now()}-${codeBlockCounter}`;
        const placeholder = `___CODEBLOCK_${codeBlockCounter}___`;
        codeBlockCounter++;
        
        codeBlocks[placeholder] = `<div class='code-block-container' style='position:relative;margin:16px 0'><button class='copy-code-btn' data-code-id='${blockId}' style='position:absolute;top:8px;right:8px;padding:4px 8px;background:#374151;color:white;border:none;border-radius:4px;font-size:12px;cursor:pointer;z-index:10'>Copy</button><pre id='${blockId}' class='bg-gray-50 border border-gray-200 text-gray-900 p-3 rounded-md overflow-x-auto font-mono text-sm' style='margin:0;line-height:1.5;padding-top:40px'><code>${code}</code></pre></div>`;
        
        return placeholder;
      }
    );
    
    // 2. Remove HTML img tags (GitHub images can't be displayed)
    html = html.replace(/<img[^>]*\/?>/gi, '');
    
    // 3. Blockquotes (before line processing)
    html = html.replace(/^>\s+(.*)$/gm, "<blockquote class='border-l-4 border-gray-300 text-gray-700 bg-gray-50' style='margin:8px 0;padding:8px 16px;border-radius:4px;display:block'>$1</blockquote>");
    
    // 4. Remove markdown images (can't reliably display external images)
    html = html.replace(/!\[([^\]]*)\]\([^)]+\)/g, '');
    
    // 4. Headers (balanced spacing - GitHub style)
    html = html.replace(/^#### (.*?)$/gm, "<h4 class='text-base font-semibold text-gray-900' style='margin-top:16px;margin-bottom:8px;display:block'>$1</h4>");
    html = html.replace(/^### (.*?)$/gm, "<h3 class='text-lg font-semibold text-gray-900' style='margin-top:16px;margin-bottom:8px;display:block'>$1</h3>");
    html = html.replace(/^## (.*?)$/gm, "<h2 class='text-xl font-semibold text-gray-900 border-b border-gray-200' style='margin-top:24px;margin-bottom:12px;padding-bottom:8px;display:block'>$1</h2>");
    html = html.replace(/^# (.*?)$/gm, "<h1 class='text-2xl font-semibold text-gray-900 border-b border-gray-200' style='margin-top:0;margin-bottom:12px;padding-bottom:8px;display:block'>$1</h1>");
    
    // 5. Horizontal rules
    html = html.replace(/^---$/gm, "<hr style='margin:16px 0;border-top:1px solid #d1d5db;display:block' />");
    
    // 6. Links (must be after images, before inline formatting)
    html = html.replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      "<a href='$2' target='_blank' rel='noopener noreferrer' class='text-blue-600 hover:text-blue-800 underline' style='display:inline-block;margin:4px 0'>$1</a>"
    );
    
    // 7. Inline formatting (after links to avoid breaking link text)
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong class='font-semibold text-gray-900'>$1</strong>");
    html = html.replace(/\*([^*]+)\*/g, "<em class='italic'>$1</em>");
    html = html.replace(/`([^`]+)`/g, "<code class='bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono text-pink-600'>$1</code>");
    
    // 8. Lists (process line by line)
    const lines = html.split('\n');
    const processedLines: string[] = [];
    let inList = false;
    let listType = '';
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Unordered list
      if (line.match(/^[\s]*[-*+]\s+/)) {
        if (!inList || listType !== 'ul') {
          if (inList) processedLines.push(listType === 'ul' ? '</ul>' : '</ol>');
          processedLines.push("<ul class='list-disc pl-6' style='margin:8px 0;padding-left:24px;display:block'>");
          inList = true;
          listType = 'ul';
        }
        processedLines.push(`<li class='text-gray-700' style='margin-bottom:4px;line-height:1.5'>${line.replace(/^[\s]*[-*+]\s+/, '')}</li>`);
      }
      // Ordered list
      else if (line.match(/^[\s]*\d+\.\s+/)) {
        if (!inList || listType !== 'ol') {
          if (inList) processedLines.push(listType === 'ul' ? '</ul>' : '</ol>');
          processedLines.push("<ol class='list-decimal pl-6' style='margin:8px 0;padding-left:24px;display:block'>");
          inList = true;
          listType = 'ol';
        }
        processedLines.push(`<li class='text-gray-700' style='margin-bottom:4px;line-height:1.5'>${line.replace(/^[\s]*\d+\.\s+/, '')}</li>`);
      }
      else {
        if (inList) {
          processedLines.push(listType === 'ul' ? '</ul>' : '</ol>');
          inList = false;
          listType = '';
        }
        // Only wrap if the line doesn't already have block-level HTML or is a placeholder
        if (line.trim() && !line.match(/^<(h[1-6]|div|p|blockquote|pre|hr|ul|ol|img)/) && !line.match(/___CODEBLOCK_\d+___/)) {
          processedLines.push(`<div style='margin:4px 0'>${line}</div>`);
        } else if (line.trim()) {
          processedLines.push(line);
        }
      }
    }
    
    if (inList) {
      processedLines.push(listType === 'ul' ? '</ul>' : '</ol>');
    }
    
    html = processedLines.join('');
    
    // 9. Restore code blocks from placeholders
    Object.keys(codeBlocks).forEach(placeholder => {
      html = html.replace(placeholder, codeBlocks[placeholder]);
    });

    return html;
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Handle code block copy buttons
  useEffect(() => {
    if (!preview) return

    const handleCopyClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.classList.contains('copy-code-btn')) {
        const codeId = target.getAttribute('data-code-id')
        if (codeId) {
          const codeElement = document.getElementById(codeId)
          if (codeElement) {
            const text = codeElement.textContent || ''
            navigator.clipboard.writeText(text)
            target.textContent = 'Copied!'
            setCopiedBlockId(codeId)
            setTimeout(() => {
              target.textContent = 'Copy'
              setCopiedBlockId(null)
            }, 2000)
          }
        }
      }
    }

    document.addEventListener('click', handleCopyClick)
    return () => document.removeEventListener('click', handleCopyClick)
  }, [preview, value])

  return (
    <div className="border border-blue-100/20 rounded-lg overflow-hidden bg-white shadow-sm">
      <style dangerouslySetInnerHTML={{__html: `
        .copy-code-btn:hover {
          background-color: #4B5563 !important;
        }
      `}} />
      {/* Toolbar */}
      <div className="flex items-center gap-1 sm:gap-2 p-2 sm:p-4 border-b border-blue-100/20 bg-gradient-to-r from-blue-50/50 to-purple-50/50 flex-wrap">
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertMarkdown("# ", "")}
            className="text-xs hover:bg-blue-100"
            title="Heading 1"
          >
            H1
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertMarkdown("## ", "")}
            className="text-xs hover:bg-blue-100"
            title="Heading 2"
          >
            H2
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertMarkdown("### ", "")}
            className="text-xs hover:bg-blue-100"
            title="Heading 3"
          >
            H3
          </Button>
        </div>

        <div className="w-px h-6 bg-blue-100/20" />

        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertMarkdown("**", "**")}
            className="text-xs hover:bg-blue-100 font-bold"
            title="Bold"
          >
            B
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertMarkdown("*", "*")}
            className="text-xs hover:bg-blue-100 italic"
            title="Italic"
          >
            I
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertMarkdown("`", "`")}
            className="text-xs hover:bg-blue-100 font-mono"
            title="Inline Code"
          >
            Code
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertMarkdown("```\n", "\n```")}
            className="text-xs hover:bg-blue-100 font-mono"
            title="Code Block"
          >
            Block
          </Button>
        </div>

        <div className="w-px h-6 bg-blue-100/20" />

        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertMarkdown("- ", "")}
            className="text-xs hover:bg-blue-100"
            title="Bullet List"
          >
            • List
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertMarkdown("1. ", "")}
            className="text-xs hover:bg-blue-100"
            title="Numbered List"
          >
            1. List
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertMarkdown("> ", "")}
            className="text-xs hover:bg-blue-100"
            title="Quote"
          >
            Quote
          </Button>
        </div>

        <div className="w-px h-6 bg-blue-100/20" />

        <Button
          size="sm"
          variant="ghost"
          onClick={() => insertMarkdown("[", "](url)")}
          className="text-xs hover:bg-blue-100"
          title="Link"
        >
          Link
        </Button>

        <div className="ml-auto flex items-center gap-1 sm:gap-2 flex-wrap">
          <span className={`text-xs ${
            value.length > 125000 
              ? 'text-red-600' 
              : value.length > 100000 
                ? 'text-yellow-600' 
                : 'text-gray-600'
          }`}>
            {value.length.toLocaleString()}/125,000
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={copyToClipboard}
            className="text-xs hover:bg-blue-100"
            title="Copy to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant={preview ? "default" : "ghost"}
            onClick={() => setPreview(!preview)}
            className="text-xs"
          >
            {preview ? <Code className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {preview ? "Edit" : "Preview"}
          </Button>
        </div>
      </div>

      {/* Editor/Preview */}
      <div className="relative">
        {!preview ? (
          <textarea
            id="markdown-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              placeholder ||
              "Write your changelog in markdown...\n\n# Features\n- Feature 1\n- Feature 2\n\n## Bug Fixes\n- Fixed issue #123"
            }
            className="w-full h-96 p-4 font-mono text-sm resize-none focus:outline-none bg-white text-foreground"
          />
        ) : (
          <div
            className="w-full h-96 p-8 overflow-y-auto max-w-none bg-white text-gray-900 text-base"
            style={{ lineHeight: '1.6' }}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(value) }}
          />
        )}
      </div>
    </div>
  )
}
