"use client"

import { useState, useEffect } from "react"
import { Mail, User, Calendar, Edit2, Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { apiClient } from "@/lib/api"
import { useAuth } from "@/contexts/AuthContext"

export function AccountInformationSection() {
  const { updateUser } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState({
    firstName: "",
    lastName: "",
    company: "",
  })
  const [accountInfo, setAccountInfo] = useState({
    firstName: "",
    lastName: "",
    name: "",
    email: "",
    company: "",
    joinDate: "",
  })

  const [editedInfo, setEditedInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
  })

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true)
        setError(null)
        const user = await apiClient.getMe()
        
        setAccountInfo({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          name: user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim() || "",
          email: user.email || "",
          company: user.company || "",
          joinDate: user.createdAt ? new Date(user.createdAt).toISOString().split('T')[0] : "",
        })
        
        setEditedInfo({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          email: user.email || "",
          company: user.company || "",
        })
      } catch (err) {
        console.error('Failed to load user data:', err)
        let errorMessage = 'Unable to load account information'
        if (err instanceof Error) {
          if (err.message.includes('401') || err.message.includes('Unauthorized')) {
            errorMessage = 'Please log in to view your account information'
          } else if (err.message.includes('Network') || err.message.includes('fetch')) {
            errorMessage = 'Unable to connect to the server. Please check your connection.'
          } else {
            errorMessage = `Error: ${err.message}`
          }
        }
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [])

  const validateField = (field: string, value: string): string => {
    const trimmedValue = value.trim()
    
    switch (field) {
      case 'firstName':
        if (trimmedValue.length < 1) return "First name must be at least 1 character"
        if (trimmedValue.length > 19) return "First name must not exceed 19 characters"
        return ""
      case 'lastName':
        if (trimmedValue.length < 1) return "Last name must be at least 1 character"
        if (trimmedValue.length > 19) return "Last name must not exceed 19 characters"
        return ""
      case 'company':
        if (trimmedValue.length > 40) return "Company name must not exceed 40 characters"
        return ""
      default:
        return ""
    }
  }

  const handleSave = async () => {
    // Validate all fields
    const errors = {
      firstName: validateField('firstName', editedInfo.firstName),
      lastName: validateField('lastName', editedInfo.lastName),
      company: validateField('company', editedInfo.company),
    }
    
    setFieldErrors(errors)
    
    // Check if any errors exist
    if (errors.firstName || errors.lastName || errors.company) {
      setError('Please fix the validation errors before saving')
      return
    }
    
    try {
      setSaving(true)
      setError(null)
      
      const updatedUser = await apiClient.updateProfile({
        firstName: editedInfo.firstName.trim(),
        lastName: editedInfo.lastName.trim(),
        email: editedInfo.email,
        company: editedInfo.company.trim(),
      })
      
      setAccountInfo({
        firstName: updatedUser.firstName || "",
        lastName: updatedUser.lastName || "",
        name: updatedUser.name || `${updatedUser.firstName || ""} ${updatedUser.lastName || ""}`.trim() || "",
        email: updatedUser.email || "",
        company: updatedUser.company || "",
        joinDate: updatedUser.createdAt ? new Date(updatedUser.createdAt).toISOString().split('T')[0] : "",
      })
      
      // Update user in AuthContext to reflect changes immediately in sidebar
      updateUser({
        id: updatedUser.id || updatedUser._id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        name: updatedUser.name || `${updatedUser.firstName || ""} ${updatedUser.lastName || ""}`.trim() || "",
        company: updatedUser.company,
      })
      
      setIsEditing(false)
      setFieldErrors({ firstName: "", lastName: "", company: "" })
    } catch (err) {
      console.error('Failed to update profile:', err)
      let errorMessage = 'Failed to update profile. Please try again.'
      if (err instanceof Error) {
        if (err.message.includes('409') || err.message.includes('already in use')) {
          errorMessage = 'Email is already in use by another account'
        } else if (err.message.includes('401') || err.message.includes('Unauthorized')) {
          errorMessage = 'Please log in to update your profile'
        } else if (err.message.includes('Network') || err.message.includes('fetch')) {
          errorMessage = 'Unable to connect to the server. Please check your connection.'
        } else {
          errorMessage = `Error: ${err.message}`
        }
      }
      setError(errorMessage)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setEditedInfo({
      firstName: accountInfo.firstName,
      lastName: accountInfo.lastName,
      email: accountInfo.email,
      company: accountInfo.company,
    })
    setIsEditing(false)
    setError(null)
    setFieldErrors({ firstName: "", lastName: "", company: "" })
  }

  const handleFieldChange = (field: 'firstName' | 'lastName' | 'company', value: string) => {
    setEditedInfo({ ...editedInfo, [field]: value })
    // Clear field error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors({ ...fieldErrors, [field]: "" })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Account Information</h3>
          <p className="text-sm text-muted-foreground mt-1">Manage your account details and personal information</p>
        </div>
        {!isEditing && (
          <Button
            onClick={() => setIsEditing(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-lg font-medium shadow-md flex items-center gap-2"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </Button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <p className="text-red-700 font-medium text-sm">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <p className="text-blue-700 text-sm">Loading account information...</p>
          </div>
        </div>
      )}

      {/* Account Info Cards */}
      {!loading && (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name */}
        <div className="bg-white border border-blue-100/30 rounded-lg p-4 hover:border-blue-200 transition-all">
          <div className="flex items-center gap-3 mb-2">
            <User className="w-4 h-4 text-blue-600" />
            <label className="text-sm font-medium text-muted-foreground">Full Name</label>
          </div>
          {isEditing ? (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="relative">
                    <input
                      type="text"
                      value={editedInfo.firstName}
                      onChange={(e) => handleFieldChange('firstName', e.target.value)}
                      placeholder="First name"
                      maxLength={19}
                      className={`w-full px-3 py-2 border ${fieldErrors.firstName ? 'border-red-300 focus:ring-red-500' : 'border-blue-100 focus:ring-blue-500'} rounded-lg text-sm focus:outline-none focus:ring-2`}
                    />
                    <span className={`text-xs ${editedInfo.firstName.length >= 19 ? 'text-red-600 font-semibold' : 'text-gray-400'} mt-0.5 block`}>
                      {editedInfo.firstName.length}/19
                    </span>
                  </div>
                  {fieldErrors.firstName && (
                    <p className="text-xs text-red-600 mt-1">{fieldErrors.firstName}</p>
                  )}
                </div>
                <div>
                  <div className="relative">
                    <input
                      type="text"
                      value={editedInfo.lastName}
                      onChange={(e) => handleFieldChange('lastName', e.target.value)}
                      placeholder="Last name"
                      maxLength={19}
                      className={`w-full px-3 py-2 border ${fieldErrors.lastName ? 'border-red-300 focus:ring-red-500' : 'border-blue-100 focus:ring-blue-500'} rounded-lg text-sm focus:outline-none focus:ring-2`}
                    />
                    <span className={`text-xs ${editedInfo.lastName.length >= 19 ? 'text-red-600 font-semibold' : 'text-gray-400'} mt-0.5 block`}>
                      {editedInfo.lastName.length}/19
                    </span>
                  </div>
                  {fieldErrors.lastName && (
                    <p className="text-xs text-red-600 mt-1">{fieldErrors.lastName}</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-foreground font-medium">{accountInfo.name || `${accountInfo.firstName} ${accountInfo.lastName}`.trim() || "—"}</p>
          )}
        </div>

        {/* Email */}
        <div className="bg-white border border-blue-100/30 rounded-lg p-4 hover:border-blue-200 transition-all">
          <div className="flex items-center gap-3 mb-2">
            <Mail className="w-4 h-4 text-blue-600" />
            <label className="text-sm font-medium text-muted-foreground">Email</label>
          </div>
          <p className="text-foreground font-medium">{accountInfo.email || "—"}</p>
          {isEditing && (
            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
          )}
        </div>

        {/* Company */}
        <div className="bg-white border border-blue-100/30 rounded-lg p-4 hover:border-blue-200 transition-all">
          <div className="flex items-center gap-3 mb-2">
            <User className="w-4 h-4 text-blue-600" />
            <label className="text-sm font-medium text-muted-foreground">Company</label>
          </div>
          {isEditing ? (
            <div>
              <input
                type="text"
                value={editedInfo.company}
                onChange={(e) => handleFieldChange('company', e.target.value)}
                placeholder="Company name (optional)"
                maxLength={40}
                className={`w-full px-3 py-2 border ${fieldErrors.company ? 'border-red-300 focus:ring-red-500' : 'border-blue-100 focus:ring-blue-500'} rounded-lg text-sm focus:outline-none focus:ring-2`}
              />
              <span className={`text-xs ${editedInfo.company.length >= 40 ? 'text-red-600 font-semibold' : 'text-gray-400'} mt-0.5 block`}>
                {editedInfo.company.length}/40
              </span>
              {fieldErrors.company && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.company}</p>
              )}
            </div>
          ) : (
            <p className="text-foreground font-medium">{accountInfo.company || "—"}</p>
          )}
        </div>

        {/* Join Date */}
        <div className="bg-white border border-blue-100/30 rounded-lg p-4 hover:border-blue-200 transition-all">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <label className="text-sm font-medium text-muted-foreground">Member Since</label>
          </div>
          <p className="text-foreground font-medium">{accountInfo.joinDate || "—"}</p>
        </div>
      </div>
      )}

      {/* Edit Actions */}
      {isEditing && (
        <div className="flex gap-3 justify-end">
          <Button
            onClick={handleCancel}
            variant="outline"
            className="rounded-lg flex items-center gap-2 bg-transparent"
          >
            <X className="w-4 h-4" />
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-lg font-medium shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
