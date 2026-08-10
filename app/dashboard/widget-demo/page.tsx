"use client"

import { useState } from "react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { ChangelogWidget } from "@/components/changelog-widget"
import { Copy, Check, Palette, Code, Sparkles, Settings, Zap, Eye } from "lucide-react"

export default function WidgetDemoPage() {
  const [widgetConfig, setWidgetConfig] = useState({
    projectName: process.env.NEXT_PUBLIC_WIDGET_PROJECT_NAME || "shipNote-Example",
    apiKey: process.env.NEXT_PUBLIC_WIDGET_API_KEY || "",
    primaryColor: "#6366f1",
    position: "right" as "left" | "right",
    title: "Project Changelog"
  })

  const [copied, setCopied] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [selectedFramework, setSelectedFramework] = useState('react')
  const [frameworkCopied, setFrameworkCopied] = useState(false)

  const generateEmbedCode = () => {
    return `// React Component Example
import { ChangelogWidget } from '@shipnote/changelog-widget'

function App() {
  const widgetConfig = {
    projectName: 'YOUR_PROJECT_NAME',
    apiKey: 'YOUR_PUBLIC_API_KEY',
    primaryColor: '${widgetConfig.primaryColor}',
    position: '${widgetConfig.position}',
    title: '${widgetConfig.title}',
    
    // Optional - Custom Styling
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '14px',
    backgroundColor: '#ffffff',
    textColor: '#1a1a1a',
    borderRadius: '12px',
    width: '400px',
  }

  return <ChangelogWidget config={widgetConfig} />
}`
  }

  const copyEmbedCode = () => {
    navigator.clipboard.writeText(generateEmbedCode())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getFrameworkCode = () => {
    const examples: Record<string, string> = {
      react: `// React Component
import { ChangelogWidget } from '@shipnote/changelog-widget'

function App() {
  const config = {
    projectName: 'YOUR_PROJECT_NAME',
    apiKey: 'YOUR_PUBLIC_API_KEY',
    primaryColor: '${widgetConfig.primaryColor}',
    position: '${widgetConfig.position}',
    title: '${widgetConfig.title}',
    
    // Customize to match your site
    fontFamily: 'Inter, sans-serif',
    backgroundColor: '#ffffff',
    textColor: '#1a1a1a',
    borderRadius: '12px',
    width: '400px'
  }

  return <ChangelogWidget config={config} />
}`,
      vue: `<!-- Vue.js Component -->
<template>
  <ChangelogWidget :config="config" />
</template>

<script>
import ChangelogWidget from '@shipnote/changelog-widget/dist/vue/ChangelogWidget.vue'

export default {
  components: { ChangelogWidget },
  data() {
    return {
      config: {
        projectName: 'YOUR_PROJECT_NAME',
        apiKey: 'YOUR_PUBLIC_API_KEY',
        primaryColor: '${widgetConfig.primaryColor}',
        position: '${widgetConfig.position}',
        buttonText: '${widgetConfig.buttonText}',
        title: '${widgetConfig.title}',
        
        // Customize to match your site
        fontFamily: 'Inter, sans-serif',
        backgroundColor: '#ffffff',
        textColor: '#1a1a1a'
      }
    }
  }
}
</script>`,
      angular: `// Angular Component
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: '<shipnote-changelog-widget [config]="config"></shipnote-changelog-widget>'
})
export class AppComponent {
  config = {
    projectName: 'YOUR_PROJECT_NAME',
    apiKey: 'YOUR_PUBLIC_API_KEY',
    primaryColor: '${widgetConfig.primaryColor}',
    position: '${widgetConfig.position}',
    title: '${widgetConfig.title}',
    
    // Customize to match your site
    fontFamily: 'Inter, sans-serif',
    backgroundColor: '#ffffff',
    textColor: '#1a1a1a'
  };
}`
    }
    return examples[selectedFramework] || examples.react
  }

  const copyFrameworkCode = () => {
    navigator.clipboard.writeText(getFrameworkCode())
    setFrameworkCopied(true)
    setTimeout(() => setFrameworkCopied(false), 2000)
  }

  return (
    <ProtectedRoute>
      <div className="flex flex-col lg:flex-row min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <DashboardSidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
            {/* Header */}
            <div className="mb-6 sm:mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Changelog Widget</h1>
              <p className="text-sm sm:text-base text-muted-foreground">Embed a beautiful changelog widget on your website</p>
            </div>

            <div className="max-w-6xl space-y-4 sm:space-y-6">
              {/* What We Offer */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-4 sm:p-6 lg:p-8 text-white shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4 mb-4 sm:mb-6">
                  <div className="p-2 sm:p-3 bg-white/20 rounded-lg">
                    <Sparkles className="w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold mb-2">What We Offer</h2>
                    <p className="text-sm sm:text-base text-blue-100">A fully customizable changelog widget for any website or application</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Code className="w-5 h-5" />
                      <h3 className="font-semibold">Multi-Framework</h3>
                    </div>
                    <p className="text-sm text-blue-100">Works with React, Vue.js, and Angular</p>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Palette className="w-5 h-5" />
                      <h3 className="font-semibold">Fully Customizable</h3>
                    </div>
                    <p className="text-sm text-blue-100">Match your brand with custom colors, fonts, and CSS</p>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-5 h-5" />
                      <h3 className="font-semibold">Easy Integration</h3>
                    </div>
                    <p className="text-sm text-blue-100">Install via npm or embed with a simple script tag</p>
                  </div>
                </div>
              </div>

              {/* Customization Panel */}
              <div className="bg-white rounded-xl border border-blue-100/20 p-4 sm:p-6 shadow-sm">
                <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                  <Settings className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                  <h3 className="text-lg sm:text-xl font-semibold text-foreground">Customize Your Widget</h3>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Primary Color
                    </label>
                    <input
                      type="text"
                      value={widgetConfig.primaryColor}
                      onChange={(e) => setWidgetConfig({ ...widgetConfig, primaryColor: e.target.value })}
                      placeholder="#007bff"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Position
                    </label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setWidgetConfig({ ...widgetConfig, position: 'left' })}
                        className={`flex-1 px-4 py-2 rounded-lg border-2 font-medium transition-all ${
                          widgetConfig.position === 'left'
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        Left
                      </button>
                      <button
                        onClick={() => setWidgetConfig({ ...widgetConfig, position: 'right' })}
                        className={`flex-1 px-4 py-2 rounded-lg border-2 font-medium transition-all ${
                          widgetConfig.position === 'right'
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        Right
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Widget Title <span className="text-xs text-gray-500">(max 22 chars)</span>
                    </label>
                    <input
                      type="text"
                      value={widgetConfig.title}
                      onChange={(e) => {
                        if (e.target.value.length <= 22) {
                          setWidgetConfig({ ...widgetConfig, title: e.target.value })
                        }
                      }}
                      maxLength={22}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                    />
                    <p className="text-xs text-gray-500 mt-1">{widgetConfig.title.length}/22</p>
                  </div>
                </div>
              </div>

              {/* Live Preview */}
              <div className="bg-white rounded-xl border border-blue-100/20 shadow-sm">
                <div className="px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-foreground">Live Preview</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                        Click the button on the {widgetConfig.position} side to see the widget in action
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowPreview(!showPreview)}
                    className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg font-medium transition-all text-sm sm:text-base ${
                      showPreview
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {showPreview ? 'Hide Preview' : 'Show Preview'}
                  </button>
                </div>
              </div>

              {/* React Example Code */}
              <div className="bg-white rounded-xl border border-blue-100/20 shadow-sm">
                <div className="border-b border-gray-100 px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-foreground">React Example</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">Copy and paste into your React component</p>
                  </div>
                  <button
                    onClick={copyEmbedCode}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <div className="p-6">
                  <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-sm overflow-x-auto font-mono">
{generateEmbedCode()}
                  </pre>
                </div>
              </div>

              {/* Framework Support */}
              <div className="bg-white rounded-xl border border-blue-100/20 shadow-sm">
                <div className="border-b border-gray-100 px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Code className="w-6 h-6 text-purple-600" />
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">All Framework Examples</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Choose your framework to see implementation code
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  {/* Framework Tabs */}
                  <div className="flex gap-2 mb-4 overflow-x-auto">
                    {[
                      { id: 'react', label: 'React', color: 'blue' },
                      { id: 'vue', label: 'Vue.js', color: 'green' },
                      { id: 'angular', label: 'Angular', color: 'red' }
                    ].map((framework) => (
                      <button
                        key={framework.id}
                        onClick={() => setSelectedFramework(framework.id)}
                        className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                          selectedFramework === framework.id
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {framework.label}
                      </button>
                    ))}
                  </div>

                  {/* Code Display */}
                  <div className="relative">
                    <button
                      onClick={copyFrameworkCode}
                      className="absolute top-4 right-4 px-3 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium z-10"
                    >
                      {frameworkCopied ? (
                        <>
                          <Check className="w-4 h-4 inline mr-1" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 inline mr-1" />
                          Copy
                        </>
                      )}
                    </button>
                    <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-sm overflow-x-auto font-mono pt-12">
{getFrameworkCode()}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Full Documentation */}
              <div className="bg-white rounded-xl border border-blue-100/20 shadow-sm">
                <div className="border-b border-gray-100 px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Palette className="w-6 h-6 text-pink-600" />
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">Complete Customization Guide</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        All available options to match your website theme
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="p-6 space-y-6">
                  {/* Required Options */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">
                      Required Configuration
                    </h4>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      <div className="grid md:grid-cols-2 gap-3">
                        <div>
                          <code className="text-sm font-mono text-purple-600 font-semibold">projectName</code>
                          <p className="text-sm text-gray-600 mt-1">Your ShipNote project name</p>
                        </div>
                        <div>
                          <code className="text-sm font-mono text-purple-600 font-semibold">apiKey</code>
                          <p className="text-sm text-gray-600 mt-1">Public API key from Settings</p>
                        </div>
                        <div>
                          <code className="text-sm font-mono text-purple-600 font-semibold">primaryColor</code>
                          <p className="text-sm text-gray-600 mt-1">Main brand color (hex code)</p>
                        </div>
                        <div>
                          <code className="text-sm font-mono text-purple-600 font-semibold">position</code>
                          <p className="text-sm text-gray-600 mt-1">"left" or "right" side</p>
                        </div>
                        <div>
                          <code className="text-sm font-mono text-purple-600 font-semibold">title</code>
                          <p className="text-sm text-gray-600 mt-1">Widget title (max 22 chars)</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Optional Styling */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">
                      Optional Styling (Customize to Match Your Site)
                    </h4>
                    <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-5 space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-white rounded-lg p-3 border border-blue-200">
                          <code className="text-sm font-mono text-blue-600 font-semibold">fontFamily</code>
                          <p className="text-xs text-gray-600 mt-1">Custom font family</p>
                          <p className="text-xs text-gray-500 mt-1 font-mono">"Inter, sans-serif"</p>
                        </div>
                        
                        <div className="bg-white rounded-lg p-3 border border-blue-200">
                          <code className="text-sm font-mono text-blue-600 font-semibold">fontSize</code>
                          <p className="text-xs text-gray-600 mt-1">Base text size</p>
                          <p className="text-xs text-gray-500 mt-1 font-mono">"14px" (default)</p>
                        </div>
                        
                        <div className="bg-white rounded-lg p-3 border border-blue-200">
                          <code className="text-sm font-mono text-blue-600 font-semibold">titleFontSize</code>
                          <p className="text-xs text-gray-600 mt-1">Widget title size</p>
                          <p className="text-xs text-gray-500 mt-1 font-mono">"22px" (default)</p>
                        </div>
                        
                        <div className="bg-white rounded-lg p-3 border border-blue-200">
                          <code className="text-sm font-mono text-blue-600 font-semibold">backgroundColor</code>
                          <p className="text-xs text-gray-600 mt-1">Sidebar background</p>
                          <p className="text-xs text-gray-500 mt-1 font-mono">"#ffffff" (default)</p>
                        </div>
                        
                        <div className="bg-white rounded-lg p-3 border border-blue-200">
                          <code className="text-sm font-mono text-blue-600 font-semibold">textColor</code>
                          <p className="text-xs text-gray-600 mt-1">Main text color</p>
                          <p className="text-xs text-gray-500 mt-1 font-mono">"#1f2937" (default)</p>
                        </div>
                        
                        <div className="bg-white rounded-lg p-3 border border-blue-200">
                          <code className="text-sm font-mono text-blue-600 font-semibold">borderColor</code>
                          <p className="text-xs text-gray-600 mt-1">Border color</p>
                          <p className="text-xs text-gray-500 mt-1 font-mono">"#e5e7eb" (default)</p>
                        </div>
                        
                        <div className="bg-white rounded-lg p-3 border border-blue-200">
                          <code className="text-sm font-mono text-blue-600 font-semibold">borderRadius</code>
                          <p className="text-xs text-gray-600 mt-1">Corner rounding</p>
                          <p className="text-xs text-gray-500 mt-1 font-mono">"8px" (default)</p>
                        </div>
                        
                        <div className="bg-white rounded-lg p-3 border border-blue-200">
                          <code className="text-sm font-mono text-blue-600 font-semibold">width</code>
                          <p className="text-xs text-gray-600 mt-1">Widget width</p>
                          <p className="text-xs text-gray-500 mt-1 font-mono">"380px" (default)</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Advanced CSS */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">
                      Advanced: Custom CSS
                    </h4>
                    <div className="bg-gray-900 rounded-lg p-4">
                      <pre className="text-green-400 text-sm font-mono overflow-x-auto">
{`customCSS: \`
  /* Hover effects */
  .shipnote-widget-button:hover {
    transform: translateY(-50%) scale(1.05);
    transition: transform 0.2s;
  }
  
  /* Entry hover */
  .shipnote-widget-entry:hover {
    background-color: #f9fafb;
    padding: 10px;
    margin: -10px;
    border-radius: 8px;
  }
  
  /* Custom version badge */
  .shipnote-widget-version {
    background: linear-gradient(135deg, #667eea, #764ba2) !important;
    color: white !important;
    border: none !important;
  }
\``}
                      </pre>
                    </div>
                    <p className="text-sm text-gray-600 mt-3">
                      Add custom CSS to style the widget with unlimited control using available class names.
                    </p>
                  </div>

                  {/* CSS Classes */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Available CSS Classes</h4>
                    <div className="grid md:grid-cols-3 gap-2">
                      {[
                        '.shipnote-widget-button',
                        '.shipnote-widget-sidebar',
                        '.shipnote-widget-close',
                        '.shipnote-widget-title',
                        '.shipnote-widget-entries',
                        '.shipnote-widget-entry',
                        '.shipnote-widget-version',
                        '.shipnote-widget-date',
                        '.shipnote-widget-description'
                      ].map((className) => (
                        <code key={className} className="text-xs font-mono bg-gray-100 px-3 py-2 rounded border border-gray-200">
                          {className}
                        </code>
                      ))}
                    </div>
                  </div>

                  {/* Theme Examples */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Theme Presets</h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      {/* Dark Mode */}
                      <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-400 transition-all cursor-pointer">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 bg-gray-900 rounded"></div>
                          <h5 className="font-semibold text-sm">Dark Mode</h5>
                        </div>
                        <pre className="text-xs font-mono text-gray-600 bg-gray-50 p-2 rounded mt-2 overflow-x-auto">
{`{
  primaryColor: '#3b82f6',
  backgroundColor: '#1f2937',
  textColor: '#f9fafb',
  borderColor: '#374151'
}`}
                        </pre>
                      </div>

                      {/* Minimalist */}
                      <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-400 transition-all cursor-pointer">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 bg-white border-2 border-black rounded"></div>
                          <h5 className="font-semibold text-sm">Minimalist</h5>
                        </div>
                        <pre className="text-xs font-mono text-gray-600 bg-gray-50 p-2 rounded mt-2 overflow-x-auto">
{`{
  primaryColor: '#000000',
  backgroundColor: '#ffffff',
  textColor: '#000000',
  borderRadius: '0px'
}`}
                        </pre>
                      </div>

                      {/* Colorful */}
                      <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-400 transition-all cursor-pointer">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-orange-500 rounded"></div>
                          <h5 className="font-semibold text-sm">Colorful</h5>
                        </div>
                        <pre className="text-xs font-mono text-gray-600 bg-gray-50 p-2 rounded mt-2 overflow-x-auto">
{`{
  primaryColor: '#ec4899',
  backgroundColor: '#fef3f2',
  textColor: '#7c2d12',
  borderRadius: '16px'
}`}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Installation Guide */}
              <div className="bg-white rounded-xl border border-blue-100/20 shadow-sm">
                <div className="border-b border-gray-100 px-6 py-4">
                  <h3 className="text-lg font-semibold text-foreground">Installation & Setup</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-6">
                    {/* Step 1 */}
                    <div className="flex gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                          1
                        </div>
                      </div>
                      <div className="flex-1">
                        <h5 className="font-semibold text-gray-900 mb-2">Install the Package</h5>
                        <pre className="bg-gray-900 text-green-400 p-3 rounded text-sm font-mono">
npm install @shipnote/changelog-widget
                        </pre>
                        <p className="text-sm text-gray-600 mt-2">
                          Available for React, Vue.js, and Angular
                        </p>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="flex gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                          2
                        </div>
                      </div>
                      <div className="flex-1">
                        <h5 className="font-semibold text-gray-900 mb-2">Get Your Credentials</h5>
                        <p className="text-sm text-gray-600 mb-2">
                          Go to <a href="/dashboard/settings" className="text-blue-600 underline font-medium">Settings → API Keys</a>
                        </p>
                        <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                          <li>Generate a new API key</li>
                          <li>Copy your Project Name</li>
                          <li>Copy your API Key</li>
                        </ul>
                      </div>
                    </div>

                    {/* Step 3 */}
                    <div className="flex gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                          3
                        </div>
                      </div>
                      <div className="flex-1">
                        <h5 className="font-semibold text-gray-900 mb-2">Configure & Deploy</h5>
                        <p className="text-sm text-gray-600 mb-2">
                          Import the widget and pass your configuration:
                        </p>
                        <pre className="bg-gray-900 text-green-400 p-3 rounded text-sm font-mono overflow-x-auto">
{`import { ChangelogWidget } from '@shipnote/changelog-widget'

const config = {
  projectName: 'your-project-name',
  apiKey: 'your-api-key',
  primaryColor: '#007bff',
  position: 'right',
  title: 'Changelog'
}

<ChangelogWidget config={config} />`}
                        </pre>
                      </div>
                    </div>

                    {/* Step 4 */}
                    <div className="flex gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-pink-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                          4
                        </div>
                      </div>
                      <div className="flex-1">
                        <h5 className="font-semibold text-gray-900 mb-2">Customize (Optional)</h5>
                        <p className="text-sm text-gray-600 mb-2">
                          Add styling options to match your brand:
                        </p>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <p className="text-sm text-blue-900">
                            <strong>Tip:</strong> Start with just the required fields, then add custom fonts, colors, and CSS as needed to match your website perfectly!
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Important Notes */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white border border-blue-100/20 rounded-xl p-6 shadow-sm">
                  <h4 className="text-lg font-semibold text-foreground mb-4">
                    What You Can Do
                  </h4>
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-0.5">•</span>
                      <span>Customize all colors, fonts, and spacing</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-0.5">•</span>
                      <span>Add unlimited custom CSS for precise control</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-0.5">•</span>
                      <span>Match your exact brand guidelines</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-0.5">•</span>
                      <span>Use in React, Vue, and Angular</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-0.5">•</span>
                      <span>Responsive and mobile-friendly</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-0.5">•</span>
                      <span>Real-time updates when you publish</span>
                    </li>
                  </ul>
                </div>

                <div className="bg-white border border-blue-100/20 rounded-xl p-6 shadow-sm">
                  <h4 className="text-lg font-semibold text-foreground mb-4">
                    Important Notes
                  </h4>
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600 mt-0.5">•</span>
                      <span>"Powered by ShipNote" badge is always visible</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600 mt-0.5">•</span>
                      <span>Widget auto-updates when you publish changes</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600 mt-0.5">•</span>
                      <span>No code changes needed after initial setup</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600 mt-0.5">•</span>
                      <span>Free tier: 1,000 API requests/month</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600 mt-0.5">•</span>
                      <span>All customization options are optional</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-purple-600 mt-0.5">•</span>
                      <span>Full TypeScript support included</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
      
      {/* Widget rendered at page level - doesn't create layout gaps */}
      {showPreview && <ChangelogWidget config={widgetConfig} />}
    </ProtectedRoute>
  )
}
