"use client"

import { Button } from "@/components/ui/button"
import { Copy, Check, Plus, Trash2, AlertCircle, Eye, EyeOff, Activity, TrendingUp, Zap, ChevronDown, ChevronUp, Clock } from "lucide-react"
import { useState, useEffect } from "react"
import { apiClient, type ApiKey, type ApiKeyGenerateResponse, type ApiKeyAnalytics } from "@/lib/api"
import { Card } from "@/components/ui/card"

export function ApiKeysSection() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showGenerateModal, setShowGenerateModal] = useState(false)
  const [newKeyName, setNewKeyName] = useState("")
  const [expiresInDays, setExpiresInDays] = useState<number | "">(365)
  const [generatedKey, setGeneratedKey] = useState<ApiKeyGenerateResponse | null>(null)
  const [generating, setGenerating] = useState(false)
  const [deletingKeyId, setDeletingKeyId] = useState<string | null>(null)
  const [showFullKey, setShowFullKey] = useState(false)
  const [expandedKeyId, setExpandedKeyId] = useState<string | null>(null)
  const [keyAnalytics, setKeyAnalytics] = useState<Record<string, ApiKeyAnalytics>>({})
  const [loadingAnalytics, setLoadingAnalytics] = useState<Record<string, boolean>>({})
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({})

  useEffect(() => {
    loadApiKeys()
  }, [])

  const loadApiKeys = async () => {
    try {
      setLoading(true)
      setError(null)
      const keys = await apiClient.getApiKeys()
      setApiKeys(keys)
    } catch (err: any) {
      console.error('Failed to load API keys:', err)
      setError('Failed to load API keys. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (key: string, keyId: string) => {
    navigator.clipboard.writeText(key)
    setCopiedKey(keyId)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const handleGenerateKey = async () => {
    if (!newKeyName.trim()) {
      setError('Please enter a name for the API key')
      return
    }

    if (newKeyName.trim().length > 50) {
      setError('API key name must not exceed 50 characters')
      return
    }

    if (apiKeys.length >= 4) {
      setError('You have reached the maximum limit of 4 API keys. Please delete an existing key to create a new one.')
      return
    }

    try {
      setGenerating(true)
      setError(null)

      const data: any = { name: newKeyName.trim() }
      if (expiresInDays && typeof expiresInDays === 'number' && expiresInDays > 0) {
        data.expiresInDays = expiresInDays
      }

      const result = await apiClient.generateApiKey(data)
      setGeneratedKey(result)
      setNewKeyName("")
      setExpiresInDays(365)
      
      // Reload the keys list
      await loadApiKeys()
    } catch (err: any) {
      console.error('Failed to generate API key:', err)
      setError(err.message || 'Failed to generate API key. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const handleDeleteKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to revoke this API key? This action cannot be undone.')) {
      return
    }

    try {
      setDeletingKeyId(keyId)
      setError(null)
      await apiClient.revokeApiKey(keyId)
      await loadApiKeys()
    } catch (err: any) {
      console.error('Failed to delete API key:', err)
      setError(err.message || 'Failed to revoke API key. Please try again.')
    } finally {
      setDeletingKeyId(null)
    }
  }

  const closeGeneratedKeyModal = () => {
    setGeneratedKey(null)
    setShowGenerateModal(false)
    setShowFullKey(false)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    })
  }

  const formatNumber = (num: number | string): string => {
    if (typeof num === 'string') return num
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  const loadAnalytics = async (keyId: string) => {
    if (keyAnalytics[keyId]) {
      // Already loaded
      return
    }

    try {
      setLoadingAnalytics(prev => ({ ...prev, [keyId]: true }))
      const analytics = await apiClient.getApiKeyAnalytics(keyId)
      setKeyAnalytics(prev => ({ ...prev, [keyId]: analytics }))
    } catch (err: any) {
      console.error('Failed to load analytics:', err)
      // Silently fail - analytics are optional
    } finally {
      setLoadingAnalytics(prev => ({ ...prev, [keyId]: false }))
    }
  }

  const toggleExpanded = (keyId: string) => {
    if (expandedKeyId === keyId) {
      setExpandedKeyId(null)
    } else {
      setExpandedKeyId(keyId)
      loadAnalytics(keyId)
    }
  }

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-600'
    if (percentage >= 75) return 'text-orange-600'
    if (percentage >= 50) return 'text-yellow-600'
    return 'text-green-600'
  }

  const getProgressBarColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 75) return 'bg-orange-500'
    if (percentage >= 50) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getTierBadgeColor = (tier?: string) => {
    switch (tier || 'free') {
      case 'free': return 'bg-gray-100 text-gray-800 border-gray-300'
      case 'pro': return 'bg-blue-100 text-blue-800 border-blue-300'
      case 'enterprise': return 'bg-purple-100 text-purple-800 border-purple-300'
      default: return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const maskApiKey = (key: string) => {
    if (key.length <= 15) return key
    return key.substring(0, 12) + '•••••••'
  }

  const toggleKeyVisibility = (keyId: string) => {
    setVisibleKeys(prev => ({ ...prev, [keyId]: !prev[keyId] }))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground">API Keys</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your API keys for integration {apiKeys.length > 0 && `(${apiKeys.length}/4)`}
          </p>
        </div>
        <Button
          onClick={() => setShowGenerateModal(true)}
          disabled={apiKeys.length >= 4}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
          title={apiKeys.length >= 4 ? 'Maximum 4 API keys allowed' : 'Generate a new API key'}
        >
          <Plus className="w-4 h-4 mr-2" />
          Generate New Key
        </Button>
      </div>

      {/* Error Message */}
      {error && !generatedKey && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <p className="text-red-700 text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : apiKeys.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-gray-600 mb-4">No API keys yet. Generate your first key to get started.</p>
          <Button
            onClick={() => setShowGenerateModal(true)}
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-50"
          >
            <Plus className="w-4 h-4 mr-2" />
            Generate API Key
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {apiKeys.map((apiKey) => {
            const keyId = apiKey.id
            const isExpired = apiKey.isExpired
            const isExpanded = expandedKeyId === keyId
            const analytics = keyAnalytics[keyId]
            const analyticsLoading = loadingAnalytics[keyId]

            return (
              <div 
                key={keyId} 
                className={`border rounded-lg overflow-hidden ${
                  isExpired ? 'bg-gray-50 border-gray-300' : 'bg-gradient-to-br from-blue-50 to-purple-50 border-blue-100/30'
                }`}
              >
                <div className="p-4 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-foreground">{apiKey.name}</h3>
                      {isExpired ? (
                        <span className="px-2 py-0.5 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                          Expired
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                          Active
                        </span>
                      )}
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${getTierBadgeColor(apiKey.tier)}`}>
                        {(apiKey.tier || 'free').toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="text-sm text-muted-foreground font-mono break-all">
                        {visibleKeys[keyId] ? apiKey.prefix : maskApiKey(apiKey.prefix)}
                      </code>
                      <Button
                        onClick={() => toggleKeyVisibility(keyId)}
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        title={visibleKeys[keyId] ? "Hide key" : "Show key"}
                      >
                        {visibleKeys[keyId] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      </Button>
                    </div>
                    <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                      <p>Created: {formatDate(apiKey.createdAt)}</p>
                      {apiKey.lastUsed && <p>Last used: {formatDate(apiKey.lastUsed)}</p>}
                      {apiKey.expiresAt && (
                        <p className={isExpired ? 'text-red-600 font-medium' : ''}>
                          Expires: {formatDate(apiKey.expiresAt)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4 shrink-0">
                    <Button
                      onClick={() => toggleExpanded(keyId)}
                      variant="ghost"
                      size="sm"
                      title="View usage analytics"
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                    >
                      <Activity className="w-4 h-4 mr-1" />
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </Button>
                    <Button
                      onClick={() => handleCopy(apiKey.prefix, keyId)}
                      variant="ghost"
                      size="sm"
                      title="Copy API key prefix"
                    >
                      {copiedKey === keyId ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      onClick={() => handleDeleteKey(keyId)}
                      variant="ghost"
                      size="sm"
                      disabled={deletingKeyId === keyId}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      title="Revoke API key"
                    >
                      {deletingKeyId === keyId ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Expanded Analytics Section */}
                {isExpanded && (
                  <div className="border-t border-gray-200 bg-white p-4">
                    <div className="mb-3">
                      <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-blue-600" />
                        API Usage Analytics
                      </h4>
                      <p className="text-xs text-gray-600 mt-1">
                        Usage is shared across all your API keys (1K requests/month total for FREE plan)
                      </p>
                    </div>
                    
                    {analyticsLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      </div>
                    ) : analytics ? (
                      <div className="space-y-4">
                        {/* Usage Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {/* Current Usage */}
                          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-xs font-medium text-blue-900">Current Usage</p>
                              <Activity className="w-3 h-3 text-blue-600" />
                            </div>
                            <p className={`text-xl font-bold ${getUsageColor(analytics.usage.currentPeriod.percentage)}`}>
                              {formatNumber(analytics.usage.currentPeriod.used)}
                            </p>
                            <p className="text-xs text-blue-700 mt-0.5">
                              of {typeof analytics.usage.currentPeriod.limit === 'number' 
                                ? formatNumber(analytics.usage.currentPeriod.limit) 
                                : analytics.usage.currentPeriod.limit} requests
                            </p>
                          </div>

                          {/* Remaining */}
                          <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-xs font-medium text-green-900">Remaining</p>
                              <Zap className="w-3 h-3 text-green-600" />
                            </div>
                            <p className="text-xl font-bold text-green-700">
                              {typeof analytics.usage.currentPeriod.remaining === 'number'
                                ? formatNumber(analytics.usage.currentPeriod.remaining)
                                : analytics.usage.currentPeriod.remaining}
                            </p>
                            <p className="text-xs text-green-700 mt-0.5">
                              {analytics.tier === 'enterprise' ? 'unlimited' : 'requests left'}
                            </p>
                          </div>

                          {/* Lifetime Total */}
                          <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-xs font-medium text-purple-900">Lifetime Total</p>
                              <TrendingUp className="w-3 h-3 text-purple-600" />
                            </div>
                            <p className="text-xl font-bold text-purple-700">
                              {formatNumber(analytics.usage.lifetime.totalRequests)}
                            </p>
                            <p className="text-xs text-purple-700 mt-0.5">total requests</p>
                          </div>
                        </div>

                        {/* Usage Progress Bar */}
                        {analytics.tier !== 'enterprise' && (
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-xs font-medium text-gray-700">Usage Progress</p>
                              <span className={`text-sm font-bold ${getUsageColor(analytics.usage.currentPeriod.percentage)}`}>
                                {analytics.usage.currentPeriod.percentage}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-full ${getProgressBarColor(analytics.usage.currentPeriod.percentage)} transition-all duration-500 rounded-full`}
                                style={{ width: `${Math.min(analytics.usage.currentPeriod.percentage, 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        )}

                        {/* Period Info */}
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-2">
                            <p className="text-gray-600 mb-1">Resets in</p>
                            <p className="font-semibold text-gray-900 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {analytics.usage.currentPeriod.daysUntilReset} days
                            </p>
                          </div>
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-2">
                            <p className="text-gray-600 mb-1">Period End</p>
                            <p className="font-semibold text-gray-900">
                              {new Date(analytics.usage.currentPeriod.periodEnd).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-sm text-gray-500">
                        Unable to load analytics data
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Generate API Key Modal */}
      {showGenerateModal && !generatedKey && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-6 bg-white shadow-2xl">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Generate New API Key</h3>
                <p className="text-sm text-gray-600">
                  Create a new API key to access your changelogs programmatically.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="key-name" className="text-sm font-medium text-gray-700 flex justify-between">
                  <span>Key Name <span className="text-red-500">*</span></span>
                  <span className={`text-xs font-normal ${newKeyName.length >= 50 ? 'text-red-600 font-semibold' : 'text-gray-400'}`}>
                    {newKeyName.length}/50
                  </span>
                </label>
                <input
                  type="text"
                  id="key-name"
                  value={newKeyName}
                  onChange={(e) => {
                    const value = e.target.value
                    if (value.length <= 50) {
                      setNewKeyName(value)
                      if (error) setError(null)
                    }
                  }}
                  placeholder="e.g., Production API Key"
                  maxLength={50}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="expires-in" className="text-sm font-medium text-gray-700">
                  Expires In (Optional)
                </label>
                <select
                  id="expires-in"
                  value={expiresInDays}
                  onChange={(e) => setExpiresInDays(e.target.value ? parseInt(e.target.value, 10) : "")}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="">Never</option>
                  <option value="30">30 days</option>
                  <option value="90">90 days</option>
                  <option value="180">180 days</option>
                  <option value="365">1 year</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  onClick={() => {
                    setShowGenerateModal(false)
                    setNewKeyName("")
                    setExpiresInDays(365)
                    setError(null)
                  }}
                  disabled={generating}
                  variant="outline"
                  className="flex-1 border border-gray-200 rounded-xl font-medium py-2.5"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleGenerateKey}
                  disabled={generating || !newKeyName.trim()}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-xl font-medium py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generating ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Generating...
                    </div>
                  ) : (
                    'Generate Key'
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Generated Key Modal (Show Once) */}
      {generatedKey && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg p-6 bg-white shadow-2xl">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Check className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">API Key Generated!</h3>
                  <p className="text-sm text-gray-600">
                    Please save this key securely. You won't be able to see it again.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Your API Key</label>
                <div className="relative">
                  <code className={`block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-mono text-sm break-all ${!showFullKey ? 'filter blur-sm select-none' : ''}`}>
                    {generatedKey.key}
                  </code>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                    <Button
                      onClick={() => setShowFullKey(!showFullKey)}
                      variant="ghost"
                      size="sm"
                      title={showFullKey ? "Hide key" : "Show key"}
                    >
                      {showFullKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button
                      onClick={() => handleCopy(generatedKey.key, 'generated')}
                      variant="ghost"
                      size="sm"
                      title="Copy to clipboard"
                    >
                      {copiedKey === 'generated' ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-xs text-amber-800">
                  <strong>Important:</strong> Store this key in a secure location. It won't be displayed again after you close this dialog.
                </p>
              </div>

              <Button
                onClick={closeGeneratedKeyModal}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-xl font-medium py-2.5"
              >
                I've Saved My Key
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Security Warning */}
      <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <p className="text-sm text-amber-800">
          <strong>Security Note:</strong> Keep your API keys secure and never share them publicly. 
          API keys provide access to your changelog data. Revoke keys immediately if compromised.
        </p>
      </div>
    </div>
  )
}


