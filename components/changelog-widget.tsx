"use client"

import { useState, useEffect, useRef, useCallback } from "react"

interface WidgetConfig {
  // Basic Settings
  projectName?: string
  apiKey?: string
  primaryColor: string
  position: "left" | "right"
  buttonText?: string // Deprecated: No longer used (replaced with arrow icon)
  title: string
  
  // Advanced Customization
  fontFamily?: string
  fontSize?: string
  titleFontSize?: string
  backgroundColor?: string
  textColor?: string
  borderColor?: string
  borderRadius?: string
  width?: string
  buttonFontSize?: string
  customCSS?: string
}

interface ChangelogWidgetProps {
  config: WidgetConfig
}

interface Changelog {
  _id: string
  version: string
  title: string
  content: string
  releaseDate: string
  published: boolean
}

export function ChangelogWidget({ config }: ChangelogWidgetProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [changelogs, setChangelogs] = useState<Changelog[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [projectId, setProjectId] = useState<string | null>(null)
  const [hasTrackedView, setHasTrackedView] = useState(false)
  const observerTarget = useRef<HTMLDivElement>(null)
  const lastTrackedRef = useRef<{ [key: string]: number }>({})

  // Default values - matching dashboard theme
  const fontFamily = config.fontFamily || 'system-ui, -apple-system, sans-serif'
  const fontSize = config.fontSize || '15px'
  const titleFontSize = config.titleFontSize || '24px'
  const backgroundColor = config.backgroundColor || '#ffffff'
  const textColor = config.textColor || '#1f2937'
  const borderColor = config.borderColor || '#e5e7eb'
  const borderRadius = config.borderRadius || '12px'
  const width = config.width || '480px'
  const buttonFontSize = config.buttonFontSize || '14px'

  // Render markdown to HTML with compact spacing (optimized for widget)
  const renderMarkdown = (md: string) => {
    if (!md) return ''
    let html = md
    
    // Remove images first (GitHub images can't be displayed due to CORS)
    html = html.replace(/<img[^>]*\/?>/gi, '') // Remove HTML img tags
    html = html.replace(/!\[([^\]]*)\]\([^)]+\)/g, '') // Remove markdown images
    
    // Blockquotes
    html = html.replace(/^>\s+(.*)$/gm, "<blockquote style='border-left:3px solid #d1d5db;padding-left:10px;margin:4px 0;color:#6b7280;font-style:italic'>$1</blockquote>")
    
    // Headers - compact spacing
    html = html.replace(/^###### (.*?)$/gm, "<h6 style='font-weight:600;margin:6px 0 3px 0;font-size:13px;line-height:1.3;color:#111827;display:block'>$1</h6>")
    html = html.replace(/^##### (.*?)$/gm, "<h5 style='font-weight:600;margin:6px 0 3px 0;font-size:13px;line-height:1.3;color:#111827;display:block'>$1</h5>")
    html = html.replace(/^#### (.*?)$/gm, "<h4 style='font-weight:600;margin:6px 0 3px 0;font-size:14px;line-height:1.3;color:#111827;display:block'>$1</h4>")
    html = html.replace(/^### (.*?)$/gm, "<h3 style='font-weight:600;margin:8px 0 4px 0;font-size:15px;line-height:1.3;color:#111827;display:block'>$1</h3>")
    html = html.replace(/^## (.*?)$/gm, "<h2 style='font-weight:600;margin:10px 0 4px 0;font-size:16px;line-height:1.3;color:#111827;border-bottom:1px solid #e5e7eb;padding-bottom:3px;display:block'>$1</h2>")
    html = html.replace(/^# (.*?)$/gm, "<h1 style='font-weight:600;margin:0 0 6px 0;font-size:17px;line-height:1.3;color:#111827;border-bottom:1px solid #e5e7eb;padding-bottom:3px;display:block'>$1</h1>")
    
    // Bold and italic
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong style='font-weight:600;color:#111827'>$1</strong>")
    html = html.replace(/\*([^*]+)\*/g, "<em style='font-style:italic'>$1</em>")
    
    // Code blocks
    html = html.replace(/```([\s\S]*?)```/g, "<pre style='background:#f9fafb;border:1px solid #e5e7eb;padding:6px;border-radius:4px;overflow-x:auto;margin:6px 0;font-size:11px;line-height:1.3'><code>$1</code></pre>")
    
    // Inline code
    html = html.replace(/`([^`]+)`/g, "<code style='background:#f3f4f6;color:#be185d;padding:1px 3px;border-radius:2px;font-size:12px;font-family:monospace'>$1</code>")
    
    // Lists - compact
    html = html.replace(/^\* (.+)$/gm, "<li style='margin-bottom:2px;line-height:1.4;padding-left:2px'>$1</li>")
    html = html.replace(/^- (.+)$/gm, "<li style='margin-bottom:2px;line-height:1.4;padding-left:2px'>$1</li>")
    html = html.replace(/(<li[^>]*>.*<\/li>\n?)+/g, (match) => `<ul style='margin:4px 0;padding-left:18px;list-style-type:disc'>${match}</ul>`)
    
    // Numbered lists
    html = html.replace(/^\d+\.\s+(.+)$/gm, "<li style='margin-bottom:2px;line-height:1.4;padding-left:2px'>$1</li>")
    html = html.replace(/(<li[^>]*>.*<\/li>\n?)+/g, (match) => {
      if (!match.includes('<ul')) {
        return `<ol style='margin:4px 0;padding-left:18px;list-style-type:decimal'>${match}</ol>`
      }
      return match
    })
    
    // Links (preserve these!)
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "<a href='$2' style='color:#3b82f6;text-decoration:underline' target='_blank' rel='noopener noreferrer'>$1</a>")
    
    // Horizontal rules
    html = html.replace(/^---$/gm, "<hr style='margin:8px 0;border:none;border-top:1px solid #e5e7eb' />")
    
    // Remove all newlines - no line breaks to avoid huge gaps
    html = html.replace(/\n/g, ' ')
    
    return html
  }

  // Truncate content to ~4-5 lines (200 chars)
  const truncateContent = (content: string, maxLength = 200) => {
    const plainText = content.replace(/<[^>]*>/g, '').replace(/[#*`\[\]]/g, '')
    if (plainText.length <= maxLength) return content
    
    const truncated = plainText.substring(0, maxLength).trim()
    const lastSpace = truncated.lastIndexOf(' ')
    return plainText.substring(0, lastSpace > 0 ? lastSpace : maxLength) + '...'
  }

  // Track analytics event (silent failure - won't break UI)
  const trackAnalytics = useCallback(async (eventType: 'view' | 'engagement', changelogId?: string) => {
    if (!projectId) return

    // Prevent duplicate tracking within 1 second (debounce)
    const trackingKey = `${eventType}-${changelogId || 'general'}`
    const now = Date.now()
    const lastTracked = lastTrackedRef.current[trackingKey]
    
    if (lastTracked && now - lastTracked < 1000) {
      console.log('⏭️ Skipped duplicate tracking (debounced):', trackingKey)
      return
    }
    
    lastTrackedRef.current[trackingKey] = now

    // Debug logging
    console.log('📊 Tracking:', { eventType, changelogId: changelogId ? 'yes' : 'no', projectId: projectId.slice(0, 8) + '...' })

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
      const response = await fetch(`${baseUrl}/api/analytics/track`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId,
          changelogId,
          eventType,
        }),
      })
      
      if (response.ok) {
        console.log('✅ Analytics tracked:', eventType)
      } else {
        console.warn('⚠️ Analytics tracking returned non-200:', response.status)
      }
    } catch (err) {
      // Silent failure - tracking shouldn't break the widget
      console.debug('❌ Analytics tracking failed (non-critical):', err)
    }
  }, [projectId])

  // Fetch changelogs from API
  const fetchChangelogs = useCallback(async (pageNum: number) => {
    if (!config.projectName || !config.apiKey) return
    
    try {
      setLoading(true)
      setError(null)
      
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
      const response = await fetch(
        `${baseUrl}/api/keys/public/${config.projectName}/changelogs?page=${pageNum}&limit=6`,
        {
          headers: {
            'Authorization': `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.message || 'Failed to fetch changelogs')
      }

      const data = await response.json()
      
      if (data.success && data.data?.changelogs) {
        // Store projectId for analytics tracking
        if (data.data.project?.id) {
          setProjectId(data.data.project.id)
        }

        const newChangelogs = data.data.changelogs
        setChangelogs(prev => pageNum === 1 ? newChangelogs : [...prev, ...newChangelogs])
        setHasMore(data.data.pagination?.hasNextPage || false)

        // Track scroll/load more as engagement (not on first load)
        if (pageNum > 1) {
          trackAnalytics('engagement')
        }
      } else {
        throw new Error('No changelogs available')
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load changelogs'
      setError(errorMsg)
      console.error('Error fetching changelogs:', err)
    } finally {
      setLoading(false)
    }
  }, [config.projectName, config.apiKey, trackAnalytics])

  // Initial load when widget opens
  useEffect(() => {
    if (isOpen && changelogs.length === 0 && !loading && !error) {
      fetchChangelogs(1)
    }
  }, [isOpen, changelogs.length, loading, error, fetchChangelogs])

  // Track widget view when opened (only once per session)
  useEffect(() => {
    if (isOpen && !hasTrackedView && projectId) {
      trackAnalytics('view')
      setHasTrackedView(true)
    }
  }, [isOpen, hasTrackedView, projectId, trackAnalytics])

  // Debug: Log tracking events (remove in production)
  useEffect(() => {
    if (projectId) {
      console.log('📊 Analytics ready for project:', projectId)
    }
  }, [projectId])

  // Infinite scroll observer
  useEffect(() => {
    if (!isOpen || !hasMore || loading) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          setPage(prev => {
            const nextPage = prev + 1
            fetchChangelogs(nextPage)
            return nextPage
          })
        }
      },
      { threshold: 0.1 }
    )

    const currentTarget = observerTarget.current
    if (currentTarget) {
      observer.observe(currentTarget)
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget)
      }
    }
  }, [isOpen, hasMore, loading, fetchChangelogs])

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const newSet = new Set<string>()
      // If clicking on already expanded item, collapse it (empty set)
      // Otherwise, only this item is expanded
      if (!prev.has(id)) {
        newSet.add(id)
        // Track engagement when user expands a changelog
        trackAnalytics('engagement', id)
      }
      return newSet
    })
  }

  const toggleSidebar = () => {
    setIsOpen(!isOpen)
  }

  const positionStyles = config.position === 'left' 
    ? { left: isOpen ? '0' : `-${width}` }
    : { right: isOpen ? '0' : `-${width}` }

  const buttonPositionStyles = config.position === 'left'
    ? { 
        left: '0',
        borderTopRightRadius: borderRadius,
        borderBottomRightRadius: borderRadius,
        borderTopLeftRadius: '0',
        borderBottomLeftRadius: '0'
      }
    : { 
        right: '0',
        borderTopLeftRadius: borderRadius,
        borderBottomLeftRadius: borderRadius,
        borderTopRightRadius: '0',
        borderBottomRightRadius: '0'
      }

  return (
    <>
      {/* Custom CSS */}
      {config.customCSS && (
        <style dangerouslySetInnerHTML={{ __html: config.customCSS }} />
      )}

      {/* Toggle Button - Beautiful Arrow Icon */}
      {!isOpen && (
        <button
          onClick={toggleSidebar}
          className="shipnote-widget-button"
          style={{
            position: 'fixed',
            top: '50%',
            transform: 'translateY(-50%)',
            backgroundColor: config.primaryColor,
            color: 'white',
            padding: '14px 10px',
            cursor: 'pointer',
            zIndex: 1001,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15), 0 2px 4px rgba(0,0,0,0.1)',
            border: 'none',
            borderRadius: config.position === 'left' 
              ? `0 ${borderRadius} ${borderRadius} 0` 
              : `${borderRadius} 0 0 ${borderRadius}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
            ...buttonPositionStyles
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-50%) scale(1.05)'
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.2), 0 3px 6px rgba(0,0,0,0.15)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(-50%) scale(1)'
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15), 0 2px 4px rgba(0,0,0,0.1)'
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{
              transform: config.position === 'left' ? 'rotate(0deg)' : 'rotate(180deg)',
              transition: 'transform 0.2s ease'
            }}
          >
            <path
              d="M9 18L15 12L9 6"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      {/* Sidebar Panel */}
      <aside
        className="shipnote-widget-sidebar"
        style={{
          position: 'fixed',
          top: 0,
          width: width,
          height: '100vh',
          background: `linear-gradient(to bottom, ${backgroundColor}, ${backgroundColor}f5)`,
          boxShadow: config.position === 'left' 
            ? '4px 0 20px rgba(0,0,0,0.15)' 
            : '-4px 0 20px rgba(0,0,0,0.15)',
          padding: '24px',
          boxSizing: 'border-box',
          overflowY: 'auto',
          transition: 'left 0.3s ease, right 0.3s ease',
          zIndex: 1000,
          fontFamily: fontFamily,
          display: 'flex',
          flexDirection: 'column',
          ...positionStyles
        }}
      >
        {/* Close Button */}
        <button
          onClick={toggleSidebar}
          className="shipnote-widget-close"
          style={{
            display: 'inline-block',
            marginBottom: '16px',
            cursor: 'pointer',
            color: config.primaryColor,
            fontWeight: '600',
            fontSize: '15px',
            background: 'none',
            border: 'none',
            padding: 0,
            fontFamily: fontFamily,
            transition: 'opacity 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = '0.7'}
          onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
        >
          × Close
        </button>

        {/* Title */}
        <h2 
          className="shipnote-widget-title"
          style={{
            marginTop: 0,
            marginBottom: '16px',
            paddingBottom: '12px',
            borderBottom: `2px solid ${borderColor}`,
            color: textColor,
            fontSize: '20px',
            fontWeight: '700',
            fontFamily: fontFamily,
            letterSpacing: '-0.02em'
          }}
        >
          {config.title}
        </h2>

        {/* Changelog Entries */}
        <div className="shipnote-widget-entries" style={{ flex: 1 }}>
          {error && (
            <div 
              style={{
                padding: '16px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '8px',
                color: '#991b1b',
                fontSize: '14px',
                fontFamily: fontFamily,
                textAlign: 'center'
              }}
            >
              {error}
            </div>
          )}

          {!error && changelogs.length === 0 && !loading && (
            <div 
              style={{
                padding: '32px',
                textAlign: 'center',
                color: '#6b7280',
                fontSize: '14px',
                fontFamily: fontFamily
              }}
            >
              No changelogs available
            </div>
          )}

          {changelogs.map((changelog, index) => {
            const isExpanded = expandedIds.has(changelog._id)
            const renderedContent = renderMarkdown(changelog.content)
            const displayContent = isExpanded 
              ? renderedContent 
              : renderMarkdown(truncateContent(changelog.content))
            const needsTruncation = changelog.content.length > 200

            return (
              <div
                key={changelog._id}
                className="shipnote-widget-entry"
                style={{
                  marginBottom: '14px',
                  paddingBottom: '14px',
                  borderBottom: index < changelogs.length - 1 ? `1px solid ${borderColor}` : 'none',
                  cursor: 'default'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '4px' }}>
                  <strong 
                    className="shipnote-widget-version"
                    style={{
                      display: 'inline-block',
                      fontSize: '14px',
                      fontWeight: '700',
                      color: textColor,
                      fontFamily: fontFamily,
                      background: `linear-gradient(135deg, ${config.primaryColor}15, ${config.primaryColor}05)`,
                      padding: '3px 8px',
                      borderRadius: '5px',
                      border: `1px solid ${config.primaryColor}30`
                    }}
                  >
                    {changelog.version}
                  </strong>
                  {changelog.title && (
                    <span style={{
                      fontSize: '14px',
                      color: textColor,
                      fontWeight: '600',
                      fontFamily: fontFamily
                    }}>
                      {changelog.title}
                    </span>
                  )}
                </div>
                <small 
                  className="shipnote-widget-date"
                  style={{
                    color: '#6b7280',
                    fontSize: '12px',
                    display: 'block',
                    marginBottom: '8px',
                    fontFamily: fontFamily,
                    fontWeight: '500'
                  }}
                >
                  {new Date(changelog.releaseDate).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </small>
                <div 
                  className="shipnote-widget-description"
                  style={{
                    margin: 0,
                    fontSize: fontSize,
                    color: '#374151',
                    lineHeight: '1.5',
                    fontFamily: fontFamily
                  }}
                  dangerouslySetInnerHTML={{ __html: displayContent }}
                />
                {needsTruncation && (
                  <button
                    onClick={() => toggleExpanded(changelog._id)}
                    style={{
                      marginTop: '6px',
                      background: 'none',
                      border: 'none',
                      color: config.primaryColor,
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      padding: '2px 0',
                      fontFamily: fontFamily,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                      transition: 'opacity 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = '0.7'}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                  >
                    {isExpanded ? '← Show less' : 'View more →'}
                  </button>
                )}
              </div>
            )
          })}

          {/* Loading indicator */}
          {loading && (
            <div 
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '12px',
                color: config.primaryColor,
                fontFamily: fontFamily
              }}
            >
              <div 
                style={{
                  width: '20px',
                  height: '20px',
                  border: `2px solid ${config.primaryColor}30`,
                  borderTop: `2px solid ${config.primaryColor}`,
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }}
              />
              <style dangerouslySetInnerHTML={{ __html: `
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              ` }} />
            </div>
          )}

          {/* Infinite scroll trigger */}
          {hasMore && !loading && changelogs.length > 0 && (
            <div ref={observerTarget} style={{ height: '10px' }} />
          )}

          {!hasMore && changelogs.length > 0 && (
            <div 
              style={{
                textAlign: 'center',
                padding: '10px',
                color: '#9ca3af',
                fontSize: '11px',
                fontFamily: fontFamily
              }}
            >
              No more changelogs
            </div>
          )}
        </div>

        {/* Powered by ShipNote */}
        <div 
          className="shipnote-widget-footer"
          style={{
            marginTop: 'auto',
            paddingTop: '20px',
            borderTop: `2px solid ${borderColor}`,
            textAlign: 'center',
            background: `linear-gradient(to bottom, ${backgroundColor}, ${backgroundColor}f0)`,
            flexShrink: 0
          }}
        >
          <a
            href="https://shipnote.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontSize: '13px',
              color: '#6b7280',
              textDecoration: 'none',
              transition: 'all 0.2s',
              fontFamily: fontFamily,
              fontWeight: '500'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = config.primaryColor;
              e.currentTarget.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#6b7280';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <span>Powered by</span>
            <span style={{ 
              fontWeight: '700', 
              fontSize: '15px',
              background: `linear-gradient(135deg, ${config.primaryColor}, ${config.primaryColor}cc)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              ShipNote
            </span>
          </a>
        </div>
      </aside>
    </>
  )
}
