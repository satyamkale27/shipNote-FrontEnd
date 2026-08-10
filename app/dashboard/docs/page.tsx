'use client';

import { useState, useEffect, useRef } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import Link from 'next/link';
import Image from 'next/image';

export default function ApiDocsPage() {
  const [copiedEndpoint, setCopiedEndpoint] = useState(false);
  const [copiedResponse, setCopiedResponse] = useState(false);
  const [currentSection, setCurrentSection] = useState('Docs');

  // Refs for sections
  const introRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef<HTMLDivElement>(null);
  const webhookRef = useRef<HTMLDivElement>(null);

  // Intersection Observer to track which section is in view
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-100px 0px -70% 0px',
      threshold: 0
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.getAttribute('data-section');
          if (sectionId) {
            setCurrentSection(sectionId);
          }
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    const sections = [introRef.current, apiRef.current, tokenRef.current, webhookRef.current];
    sections.forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => {
      sections.forEach((section) => {
        if (section) observer.unobserve(section);
      });
    };
  }, []);

  const copyToClipboard = (text: string, type: 'endpoint' | 'response') => {
    navigator.clipboard.writeText(text);
    if (type === 'endpoint') {
      setCopiedEndpoint(true);
      setTimeout(() => setCopiedEndpoint(false), 2000);
    } else {
      setCopiedResponse(true);
      setTimeout(() => setCopiedResponse(false), 2000);
    }
  };

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  const exampleEndpoint = `${baseUrl}/api/keys/public/go-Assignment/changelogs?page=1&limit=6`;
  
  const exampleResponse = `{
  "success": true,
  "data": {
    "changelogs": [
      {
        "_id": "690cd985676f6860c6d64a2a",
        "title": "Version 2.1.0 Release",
        "version": "2.1.0",
        "status": "published",
        "content": "# What's New\\n\\n## Features\\n- Added dark mode support\\n- Improved performance\\n\\n## Bug Fixes\\n- Fixed login issue\\n- Resolved API timeout",
        "project": "68ff4d0cf494da81d47aa346",
        "createdAt": "2024-11-05T10:30:00.000Z",
        "updatedAt": "2024-11-05T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "limit": 6,
      "totalPages": 3,
      "totalChangelogs": 15
    }
  }
}`;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        {/* Top Navigation Bar */}
        <div className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 text-sm flex items-center gap-2 font-medium">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to Dashboard
                </Link>
                <span className="text-gray-300">|</span>
                <h1 className="text-xl font-bold text-gray-900 transition-all duration-300">{currentSection}</h1>
              </div>
              <Link 
                href="/dashboard/settings" 
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Get API Key
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-5xl mx-auto px-6 py-12">
          {/* Introduction Section */}
          <div ref={introRef} data-section="Docs" className="mb-12">
            <div className="text-center mb-8">
              <div className="flex justify-center items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h1 className="text-4xl font-bold text-gray-900">ShipNote</h1>
              </div>
              <p className="text-xl text-gray-600 mb-2">Developer Documentation</p>
              <p className="text-gray-500 max-w-2xl mx-auto">
                Complete guide to integrating ShipNote with your workflow. Learn how to use our API, import changelogs from GitHub, and set up automated webhooks.
              </p>
            </div>

            {/* Quick Links */}
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              <a 
                href="#api-documentation"
                className="group bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border border-blue-200 rounded-lg p-5 transition-all duration-200 hover:shadow-md"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900">API Documentation</h3>
                </div>
                <p className="text-sm text-gray-600">Access changelogs programmatically via REST API</p>
              </a>

              <a 
                href="#github-token-setup"
                className="group bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 border border-purple-200 rounded-lg p-5 transition-all duration-200 hover:shadow-md"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900">GitHub Token</h3>
                </div>
                <p className="text-sm text-gray-600">Import releases directly from your GitHub repositories</p>
              </a>

              <a 
                href="#github-webhook-integration"
                className="group bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 border border-green-200 rounded-lg p-5 transition-all duration-200 hover:shadow-md"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900">Webhook Setup</h3>
                </div>
                <p className="text-sm text-gray-600">Auto-sync changelogs when you publish GitHub releases</p>
              </a>
            </div>

            {/* Overview */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">What You'll Learn</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">REST API Integration</h3>
                    <p className="text-sm text-gray-600">Fetch changelogs programmatically with authentication, pagination, and rate limiting.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-purple-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">GitHub Token Setup</h3>
                    <p className="text-sm text-gray-600">Create tokens with proper permissions to import releases from your repositories.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-green-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Webhook Automation</h3>
                    <p className="text-sm text-gray-600">Configure webhooks for automatic changelog creation on each GitHub release.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-orange-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Best Practices</h3>
                    <p className="text-sm text-gray-600">Security guidelines, rate limit management, and integration patterns.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* API Documentation Section */}
          <div ref={apiRef} data-section="API Documentation" id="api-documentation" className="scroll-mt-24">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-8 mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-3">Changelogs Public API</h2>
              <p className="text-lg text-gray-700 mb-4">
                Retrieve published changelogs for your projects programmatically. This API is authenticated using API keys and supports pagination for efficient data retrieval.
              </p>
              <div className="bg-white/80 backdrop-blur border border-blue-300 p-4 rounded-lg">
                <p className="text-sm text-gray-800">
                  <strong>🔑 Authentication Required:</strong> You need a valid API key to access this endpoint. Generate one from the{' '}
                  <Link href="/dashboard/settings" className="text-blue-600 underline hover:text-blue-700 font-medium">
                    Settings page
                  </Link>.
                </p>
              </div>
            </div>
          </div>

          {/* Endpoint Details */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">Endpoint</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">HTTP Method</label>
                <div className="inline-flex items-center bg-green-100 text-green-800 px-4 py-2 rounded-lg font-mono text-sm font-bold">
                  GET
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-gray-700">URL Pattern</label>
                  <button
                    onClick={() => copyToClipboard(exampleEndpoint, 'endpoint')}
                    className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
                  >
                    {copiedEndpoint ? (
                      <>
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Copied!
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <div className="bg-gray-900 text-gray-100 px-5 py-4 rounded-lg font-mono text-sm overflow-x-auto">
                  {baseUrl}/api/keys/public/<span className="text-yellow-300 font-bold">{'{projectName}'}</span>/changelogs
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Example Request</label>
                <div className="bg-gray-900 text-gray-100 px-5 py-4 rounded-lg font-mono text-sm overflow-x-auto">
                  {exampleEndpoint}
                </div>
              </div>
            </div>
          </div>

          {/* Authentication */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">Authentication</h2>
            <p className="text-gray-700 mb-4">
              Include your API key in the <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono text-red-600">Authorization</code> header with each request.
            </p>
            
            <div className="bg-gray-900 text-gray-100 px-5 py-4 rounded-lg font-mono text-sm mb-4">
              <span className="text-gray-400">Authorization:</span> <span className="text-green-400">sk_live_YOUR_API_KEY_HERE</span>
            </div>

            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
              <p className="text-sm text-yellow-900">
                <strong>⚠️ Security Warning:</strong> Keep your API keys secure. Never expose them in client-side code or public repositories.
              </p>
            </div>
          </div>

          {/* Parameters */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">Parameters</h2>
            
            {/* Path Parameters */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Path Parameters</h3>
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Parameter</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Required</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Description</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600 font-semibold">projectName</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">string</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 text-xs font-bold rounded-full bg-red-100 text-red-800">Required</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">The name of your project (e.g., "go-Assignment")</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Query Parameters */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Query Parameters</h3>
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Parameter</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Required</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Default</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Description</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600 font-semibold">page</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">number</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 text-xs font-bold rounded-full bg-gray-100 text-gray-800">Optional</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-mono">1</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Page number for pagination</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600 font-semibold">limit</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">number</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 text-xs font-bold rounded-full bg-gray-100 text-gray-800">Optional</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-mono">6</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Number of changelogs per page (max: 50)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Response */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">Response</h2>
            
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-800">Success Response (200 OK)</h3>
                <button
                  onClick={() => copyToClipboard(exampleResponse, 'response')}
                  className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
                >
                  {copiedResponse ? (
                    <>
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy
                    </>
                  )}
                </button>
              </div>
              <div className="bg-gray-900 text-gray-100 px-5 py-5 rounded-lg font-mono text-xs overflow-x-auto">
                <pre className="whitespace-pre">{exampleResponse}</pre>
              </div>
            </div>

            {/* Response Fields */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Response Fields</h3>
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Field</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Description</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr className="bg-blue-50">
                      <td className="px-6 py-3 font-semibold text-sm text-gray-900" colSpan={3}>Root Level</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">success</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">boolean</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Indicates if the request was successful</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">data</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">object</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Contains changelogs and pagination data</td>
                    </tr>
                    
                    <tr className="bg-blue-50">
                      <td className="px-6 py-3 font-semibold text-sm text-gray-900" colSpan={3}>Changelog Object</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">_id</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">string</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Unique identifier</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">title</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">string</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Changelog title</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">version</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">string</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Version number (e.g., "2.1.0")</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">status</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">string</td>
                      <td className="px-6 py-4 text-sm text-gray-700">"published" or "draft"</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">content</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">string</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Markdown content</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">project</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">string</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Project ID reference</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">createdAt</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">string</td>
                      <td className="px-6 py-4 text-sm text-gray-700">ISO 8601 timestamp</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">updatedAt</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">string</td>
                      <td className="px-6 py-4 text-sm text-gray-700">ISO 8601 timestamp</td>
                    </tr>
                    
                    <tr className="bg-blue-50">
                      <td className="px-6 py-3 font-semibold text-sm text-gray-900" colSpan={3}>Pagination Object</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">currentPage</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">number</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Current page number</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">limit</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">number</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Items per page</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">totalPages</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">number</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Total pages available</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-blue-600">totalChangelogs</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">number</td>
                      <td className="px-6 py-4 text-sm text-gray-700">Total changelog count</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Error Responses */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">Error Responses</h2>
            
            <div className="space-y-6">
              {/* 401 */}
              <div className="border border-red-200 rounded-lg p-5 bg-red-50">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded">401</span>
                  <h3 className="text-lg font-semibold text-gray-900">Unauthorized</h3>
                </div>
                <p className="text-sm text-gray-600 mb-3">Missing or invalid API key</p>
                <div className="bg-gray-900 text-gray-100 px-4 py-3 rounded-md font-mono text-xs">
                  <pre>{`{
  "success": false,
  "message": "Invalid or expired API key"
}`}</pre>
                </div>
              </div>

              {/* 404 */}
              <div className="border border-orange-200 rounded-lg p-5 bg-orange-50">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-3 py-1 bg-orange-600 text-white text-xs font-bold rounded">404</span>
                  <h3 className="text-lg font-semibold text-gray-900">Not Found</h3>
                </div>
                <p className="text-sm text-gray-600 mb-3">Project not found or no changelogs available</p>
                <div className="bg-gray-900 text-gray-100 px-4 py-3 rounded-md font-mono text-xs">
                  <pre>{`{
  "success": false,
  "message": "Project not found"
}`}</pre>
                </div>
              </div>

              {/* 429 */}
              <div className="border border-yellow-200 rounded-lg p-5 bg-yellow-50">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-3 py-1 bg-yellow-600 text-white text-xs font-bold rounded">429</span>
                  <h3 className="text-lg font-semibold text-gray-900">Too Many Requests</h3>
                </div>
                <p className="text-sm text-gray-600 mb-3">Rate limit exceeded</p>
                <div className="bg-gray-900 text-gray-100 px-4 py-3 rounded-md font-mono text-xs mb-3">
                  <pre>{`{
  "success": false,
  "message": "Rate limit exceeded. Try again after period reset."
}`}</pre>
                </div>
                <div className="bg-blue-100 border border-blue-300 p-3 rounded">
                  <p className="text-xs text-blue-900">
                    <strong>Rate Limit Headers:</strong> <code className="bg-white px-2 py-0.5 rounded">X-RateLimit-Limit</code>, <code className="bg-white px-2 py-0.5 rounded">X-RateLimit-Remaining</code>, <code className="bg-white px-2 py-0.5 rounded">X-RateLimit-Reset</code>
                  </p>
                </div>
              </div>

              {/* 500 */}
              <div className="border border-gray-300 rounded-lg p-5 bg-gray-50">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-3 py-1 bg-gray-600 text-white text-xs font-bold rounded">500</span>
                  <h3 className="text-lg font-semibold text-gray-900">Internal Server Error</h3>
                </div>
                <p className="text-sm text-gray-600 mb-3">Server error occurred</p>
                <div className="bg-gray-900 text-gray-100 px-4 py-3 rounded-md font-mono text-xs">
                  <pre>{`{
  "success": false,
  "message": "An error occurred while processing your request"
}`}</pre>
                </div>
              </div>
            </div>
          </div>

          {/* Rate Limiting */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">Rate Limiting</h2>
            <p className="text-gray-700 mb-6">
              All API requests are subject to rate limiting to ensure fair usage. Limits depend on your subscription tier.
            </p>
            
            <div className="overflow-hidden rounded-lg border border-gray-200 mb-6">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Tier</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Requests/Month</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Reset Period</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">Free</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">1,000</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">Monthly</td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">Premium</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 italic">Coming Soon</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">-</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 p-5 rounded-lg">
              <h4 className="text-sm font-bold text-gray-900 mb-3">Rate Limit Headers</h4>
              <p className="text-sm text-gray-700 mb-3">Every API response includes:</p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span><code className="bg-white px-2 py-1 rounded text-xs font-mono text-red-600">X-RateLimit-Limit</code> - Your total monthly quota</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span><code className="bg-white px-2 py-1 rounded text-xs font-mono text-red-600">X-RateLimit-Remaining</code> - Requests remaining</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span><code className="bg-white px-2 py-1 rounded text-xs font-mono text-red-600">X-RateLimit-Reset</code> - Unix timestamp when limit resets</span>
                </li>
              </ul>
            </div>
          </div>

          {/* GitHub Token Setup */}
          <div ref={tokenRef} data-section="GitHub Token Setup" id="github-token-setup" className="bg-white rounded-xl shadow-md border border-gray-200 p-8 mb-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">GitHub Token Setup</h2>
            <p className="text-gray-700 mb-6">
              To import changelogs (releases) from GitHub, you need to create a Personal Access Token with the appropriate permissions. Follow these steps to set up your GitHub token:
            </p>

            {/* Steps */}
            <div className="space-y-6 mb-8">
              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm mr-4">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Go to GitHub Settings</h3>
                  <p className="text-gray-700 mb-2">
                    Navigate to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
                  </p>
                  <a 
                    href="https://github.com/settings/tokens" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    Open GitHub Token Settings
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm mr-4">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Generate New Token</h3>
                  <p className="text-gray-700">
                    Click on "Generate new token" → "Generate new token (classic)" and give it a descriptive name like "ShipNote Changelog Access"
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm mr-4">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Select Required Permissions</h3>
                  <p className="text-gray-700 mb-4">
                    For importing changelogs and releases, you need to enable the following scopes:
                  </p>
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                    <div className="space-y-3">
                      <div className="flex items-start">
                        <svg className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <div>
                          <code className="bg-white px-3 py-1 rounded text-sm font-mono text-blue-600 font-bold">repo</code>
                          <p className="text-sm text-gray-700 mt-1">Full control of private repositories (includes access to releases)</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <svg className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <div>
                          <code className="bg-white px-3 py-1 rounded text-sm font-mono text-blue-600 font-bold">read:org</code>
                          <p className="text-sm text-gray-700 mt-1">Read organization membership and teams (if using organization repos)</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm mr-4">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Set Expiration (Optional)</h3>
                  <p className="text-gray-700">
                    Choose an expiration date for your token or select "No expiration" if you want it to work indefinitely. For security, it's recommended to set an expiration and regenerate periodically.
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm mr-4">
                  5
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Generate and Copy Token</h3>
                  <p className="text-gray-700">
                    Click "Generate token" at the bottom of the page. Copy the token immediately - you won't be able to see it again!
                  </p>
                </div>
              </div>
            </div>

            {/* Visual Guide Image */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Visual Guide
              </h3>
              <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-300">
                <Image
                  src="/docsImages/createGithubToken.png"
                  alt="GitHub Token Creation Guide - Step by step visual guide showing how to create a GitHub personal access token"
                  width={1200}
                  height={800}
                  className="w-full h-auto"
                  priority={false}
                />
              </div>
              <p className="text-sm text-gray-600 mt-3 text-center">
                Example: Creating a GitHub Personal Access Token with required permissions
              </p>
            </div>

            {/* Important Notes */}
            <div className="mt-6 space-y-4">
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
                <div className="flex">
                  <svg className="w-5 h-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-sm font-semibold text-yellow-900">Security Warning</p>
                    <p className="text-sm text-yellow-800 mt-1">
                      Keep your GitHub token secure! Treat it like a password. Never commit it to your repository or share it publicly. Store it securely in your project settings.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-lg">
                <div className="flex">
                  <svg className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-blue-900 mb-2">Using the Token</p>
                    <p className="text-sm text-blue-800 mb-4">
                      Once you have your token, you can import changelogs from GitHub. Navigate to your project → New → Import from GitHub to automatically fetch and import your GitHub releases as changelogs. Simply paste your token in the provided field to connect your repository.
                    </p>
                    
                    {/* Token Import Example Image */}
                    <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-blue-200 mt-3">
                      <Image
                        src="/docsImages/githubImportTokenExample.png"
                        alt="GitHub Token Import Example - Visual guide showing how to enter GitHub token in ShipNote to import changelogs"
                        width={1200}
                        height={600}
                        className="w-full h-auto"
                        priority={false}
                      />
                    </div>
                    <p className="text-xs text-blue-700 mt-2 text-center italic">
                      Example: Entering your GitHub token in ShipNote to import changelogs
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* GitHub Webhook Integration */}
          <div ref={webhookRef} data-section="GitHub Webhook Integration" id="github-webhook-integration" className="bg-white rounded-xl shadow-md border border-gray-200 p-8 mb-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">GitHub Webhook Integration</h2>
            <p className="text-gray-700 mb-6">
              Set up GitHub webhooks to automatically create changelogs whenever you publish a new release on GitHub. This allows real-time synchronization between your GitHub releases and ShipNote changelogs.
            </p>

            {/* Steps */}
            <div className="space-y-6 mb-8">
              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold text-sm mr-4">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Get Your Webhook URL and Secret</h3>
                  <p className="text-gray-700 mb-3">
                    In ShipNote, navigate to your project settings to find your unique webhook URL and secret. These credentials are specific to your project.
                  </p>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <p className="text-sm text-gray-700 mb-2"><strong>Your Webhook URL will look like:</strong></p>
                    <code className="block bg-gray-900 text-green-400 px-4 py-2 rounded text-xs font-mono break-all">
                      {baseUrl}/api/webhook/github/{'<your-project-id>'}
                    </code>
                    <p className="text-xs text-gray-600 mt-2">Copy this URL from your project settings in ShipNote</p>
                  </div>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold text-sm mr-4">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Go to GitHub Repository Settings</h3>
                  <p className="text-gray-700 mb-2">
                    Navigate to your GitHub repository → Settings → Webhooks → Add webhook
                  </p>
                  <a 
                    href="https://github.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700 text-sm font-medium"
                  >
                    Open GitHub
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold text-sm mr-4">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Configure Webhook Settings</h3>
                  <p className="text-gray-700 mb-4">
                    Enter your webhook details and configure the events that will trigger the webhook:
                  </p>
                  
                  <div className="space-y-4 mb-6">
                    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Required Configuration:</h4>
                      <div className="space-y-3">
                        <div className="flex items-start">
                          <svg className="w-5 h-5 text-purple-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <div>
                            <strong className="text-gray-900">Payload URL:</strong>
                            <p className="text-sm text-gray-700">Paste your webhook URL from ShipNote</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start">
                          <svg className="w-5 h-5 text-purple-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <div>
                            <strong className="text-gray-900">Content type:</strong>
                            <p className="text-sm text-gray-700">Select <code className="bg-white px-2 py-0.5 rounded text-xs font-mono">application/json</code></p>
                          </div>
                        </div>
                        
                        <div className="flex items-start">
                          <svg className="w-5 h-5 text-purple-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <div>
                            <strong className="text-gray-900">Secret:</strong>
                            <p className="text-sm text-gray-700">Paste your webhook secret from ShipNote (for security verification)</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start">
                          <svg className="w-5 h-5 text-purple-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <div>
                            <strong className="text-gray-900">SSL verification:</strong>
                            <p className="text-sm text-gray-700">Enable SSL verification (recommended)</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Visual Guide Image 1 */}
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-200 rounded-lg p-4 mb-4">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                      <svg className="w-4 h-4 text-purple-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Step 1: Basic Webhook Configuration
                    </h4>
                    <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-300">
                      <Image
                        src="/docsImages/configureGithubEvent-1.png"
                        alt="GitHub Webhook Configuration Part 1 - Setting up webhook URL, content type, and secret"
                        width={1200}
                        height={800}
                        className="w-full h-auto"
                        priority={false}
                      />
                    </div>
                    <p className="text-xs text-gray-600 mt-2 text-center">
                      Configure webhook URL, content type, and secret
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold text-sm mr-4">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Select Events to Trigger</h3>
                  <p className="text-gray-700 mb-4">
                    Choose which events should trigger the webhook. For changelog automation, you need to enable release events:
                  </p>
                  
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Recommended Event:</h4>
                    <div className="flex items-start">
                      <svg className="w-6 h-6 text-green-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <code className="bg-white px-3 py-1 rounded text-sm font-mono text-green-600 font-bold">Releases</code>
                        <p className="text-sm text-gray-700 mt-2">
                          Select "Let me select individual events" → Check "Releases"
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          This event triggers when a release is published, unpublished, created, edited, deleted, pre-released, or released.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Visual Guide Image 2 */}
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-200 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                      <svg className="w-4 h-4 text-purple-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Step 2: Event Selection
                    </h4>
                    <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-300">
                      <Image
                        src="/docsImages/configureGithubEvent-2.png"
                        alt="GitHub Webhook Configuration Part 2 - Selecting release events to trigger the webhook"
                        width={1200}
                        height={800}
                        className="w-full h-auto"
                        priority={false}
                      />
                    </div>
                    <p className="text-xs text-gray-600 mt-2 text-center">
                      Select "Releases" event to automatically sync GitHub releases with ShipNote
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold text-sm mr-4">
                  5
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Activate the Webhook</h3>
                  <p className="text-gray-700">
                    Make sure "Active" is checked, then click "Add webhook" to save. GitHub will send a test ping to verify the connection.
                  </p>
                </div>
              </div>
            </div>

            {/* Important Notes */}
            <div className="space-y-4">
              <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-lg">
                <div className="flex">
                  <svg className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-sm font-semibold text-green-900">Automatic Changelog Creation</p>
                    <p className="text-sm text-green-800 mt-1">
                      Once configured, every time you publish a release on GitHub, ShipNote will automatically create a corresponding changelog entry in your project. No manual work required!
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
                <div className="flex">
                  <svg className="w-5 h-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-sm font-semibold text-yellow-900">Webhook Secret Security</p>
                    <p className="text-sm text-yellow-800 mt-1">
                      Always use the webhook secret provided by ShipNote. This ensures that only GitHub can trigger changelog creation and prevents unauthorized webhook calls.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-lg">
                <div className="flex">
                  <svg className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-sm font-semibold text-blue-900">Testing Your Webhook</p>
                    <p className="text-sm text-blue-800 mt-1">
                      After setup, you can test the webhook by publishing a test release on GitHub. Check your ShipNote project to verify that the changelog was created automatically. You can also view webhook delivery status in GitHub repository settings.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer CTA */}
          <div className="mt-12 text-center">
            <div className="inline-block bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-8 text-white shadow-lg">
              <h3 className="text-2xl font-bold mb-2">Ready to Get Started?</h3>
              <p className="mb-6 text-blue-100">Generate your API key and start integrating today</p>
              <Link 
                href="/dashboard/settings"
                className="inline-block px-8 py-3 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition-colors font-bold"
              >
                Generate API Key
              </Link>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
