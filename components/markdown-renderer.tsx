"use client"

import { useEffect, useState } from "react"

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
  const [copiedBlockId, setCopiedBlockId] = useState<string | null>(null)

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

  // Handle code block copy buttons
  useEffect(() => {
    const handleCopyClick = (e: Event) => {
      const target = e.target as HTMLElement
      
      if (target.classList.contains('copy-code-btn')) {
        e.preventDefault()
        e.stopPropagation()
        
        const codeId = target.getAttribute('data-code-id')
        
        if (codeId) {
          const codeElement = document.getElementById(codeId)
          
          if (codeElement) {
            const text = codeElement.textContent || ''
            
            navigator.clipboard.writeText(text).then(() => {
              target.innerHTML = '✓ Copied!'
              target.style.backgroundColor = '#10B981'
              setCopiedBlockId(codeId)
              setTimeout(() => {
                target.innerHTML = 'Copy'
                target.style.backgroundColor = '#374151'
                setCopiedBlockId(null)
              }, 2000)
            }).catch(err => {
              console.error('Copy failed:', err)
              alert('Failed to copy to clipboard')
            })
          }
        }
      }
    }

    // Use capturing phase to ensure we catch the event
    document.addEventListener('click', handleCopyClick, true)
    return () => document.removeEventListener('click', handleCopyClick, true)
  }, [content])

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        .copy-code-btn {
          transition: all 0.2s ease;
        }
        .copy-code-btn:hover {
          background-color: #4B5563 !important;
        }
      `}} />
      <div 
        className={className}
        dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
      />
    </>
  )
}

