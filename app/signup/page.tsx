"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Mail, Lock, User, Building, CheckCircle2, XCircle } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

// Validation helper functions
const validateEmail = (email: string): string | null => {
  const trimmedEmail = email.trim()
  
  if (!trimmedEmail) {
    return "Email is required"
  }
  
  if (trimmedEmail.length < 5) {
    return "Email must be at least 5 characters"
  }
  
  if (trimmedEmail.length > 254) {
    return "Email must not exceed 254 characters"
  }
  
  // RFC 5322 compliant email regex
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
  
  if (!emailRegex.test(trimmedEmail)) {
    return "Please enter a valid email address"
  }
  
  return null
}

const validatePassword = (password: string): { isValid: boolean; message: string; strength: 'weak' | 'fair' | 'good' | 'strong' } => {
  if (!password) {
    return { isValid: false, message: "Password is required", strength: 'weak' }
  }
  
  if (password.length < 8) {
    return { isValid: false, message: "Password must be at least 8 characters", strength: 'weak' }
  }
  
  if (password.length > 128) {
    return { isValid: false, message: "Password must not exceed 128 characters", strength: 'weak' }
  }
  
  const hasUppercase = /[A-Z]/.test(password)
  const hasLowercase = /[a-z]/.test(password)
  const hasNumber = /[0-9]/.test(password)
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  
  let strength: 'weak' | 'fair' | 'good' | 'strong' = 'weak'
  let strengthScore = 0
  
  if (hasUppercase) strengthScore++
  if (hasLowercase) strengthScore++
  if (hasNumber) strengthScore++
  if (hasSpecialChar) strengthScore++
  if (password.length >= 12) strengthScore++
  
  if (strengthScore <= 2) strength = 'weak'
  else if (strengthScore === 3) strength = 'fair'
  else if (strengthScore === 4) strength = 'good'
  else strength = 'strong'
  
  if (!hasUppercase) {
    return { isValid: false, message: "Password must include at least one uppercase letter", strength }
  }
  
  if (!hasLowercase) {
    return { isValid: false, message: "Password must include at least one lowercase letter", strength }
  }
  
  if (!hasNumber) {
    return { isValid: false, message: "Password must include at least one number", strength }
  }
  
  if (!hasSpecialChar) {
    return { isValid: false, message: "Password must include at least one special character (!@#$%^&*)", strength }
  }
  
  return { isValid: true, message: "Password is strong", strength }
}

export default function SignupPage() {
  const router = useRouter()
  const { register } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  })

  // Field-specific errors
  const [fieldErrors, setFieldErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    password: "",
    confirmPassword: "",
  })
  
  // Password strength
  const [passwordStrength, setPasswordStrength] = useState<'weak' | 'fair' | 'good' | 'strong'>('weak')

  const validateField = (name: string, value: string): string => {
    switch (name) {
      case 'firstName':
        if (!value.trim()) return "First name is required"
        if (value.trim().length < 1) return "First name must be at least 1 character"
        if (value.trim().length > 19) return "First name must not exceed 19 characters"
        if (!/^[a-zA-Z\s'-]+$/.test(value.trim())) return "First name can only contain letters, spaces, hyphens, and apostrophes"
        return ""
      
      case 'lastName':
        if (!value.trim()) return "Last name is required"
        if (value.trim().length < 1) return "Last name must be at least 1 character"
        if (value.trim().length > 19) return "Last name must not exceed 19 characters"
        if (!/^[a-zA-Z\s'-]+$/.test(value.trim())) return "Last name can only contain letters, spaces, hyphens, and apostrophes"
        return ""
      
      case 'email':
        return validateEmail(value) || ""
      
      case 'company':
        if (!value.trim()) return "Company name is required"
        if (value.trim().length < 1) return "Company name must be at least 1 character"
        if (value.trim().length > 40) return "Company name must not exceed 40 characters"
        return ""
      
      case 'password':
        const passwordValidation = validatePassword(value)
        if (!passwordValidation.isValid) return passwordValidation.message
        return ""
      
      case 'confirmPassword':
        if (!value) return "Please confirm your password"
        if (value !== formData.password) return "Passwords do not match"
        return ""
      
      default:
        return ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // Validate all fields
    const errors = {
      firstName: validateField('firstName', formData.firstName),
      lastName: validateField('lastName', formData.lastName),
      email: validateField('email', formData.email),
      company: validateField('company', formData.company),
      password: validateField('password', formData.password),
      confirmPassword: validateField('confirmPassword', formData.confirmPassword),
    }

    setFieldErrors(errors)

    // Check if any errors exist
    const hasErrors = Object.values(errors).some(err => err !== "")
    if (hasErrors) {
      setError("Please fix the errors above before submitting")
      return
    }

    if (!formData.agreeToTerms) {
      setError("You must agree to the Terms of Service and Privacy Policy")
      return
    }

    setIsLoading(true)
    try {
      await register(
        formData.firstName.trim(),
        formData.lastName.trim(),
        formData.email.trim(),
        formData.password,
        formData.company.trim()
      )
      router.push('/dashboard/changelogs')
    } catch (err) {
      console.error('Signup error:', err)
      let errorMessage = 'Failed to create account. Please try again.'
      if (err instanceof Error) {
        if (err.message.includes('409') || err.message.includes('already exists')) {
          errorMessage = 'An account with this email already exists. Please sign in instead.'
        } else if (err.message.includes('400')) {
          errorMessage = 'Please fill in all required fields correctly.'
        } else if (err.message.includes('Network') || err.message.includes('fetch')) {
          errorMessage = 'Unable to connect to the server. Please check your connection.'
        } else {
          errorMessage = err.message
        }
      }
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    
    // Enforce character limits
    let newValue = value
    if (name === 'firstName' || name === 'lastName') {
      if (value.length > 19) {
        newValue = value.slice(0, 19)
      }
    } else if (name === 'company') {
      if (value.length > 40) {
        newValue = value.slice(0, 40)
      }
    } else if (name === 'email') {
      if (value.length > 254) {
        newValue = value.slice(0, 254)
      }
    } else if (name === 'password' || name === 'confirmPassword') {
      if (value.length > 128) {
        newValue = value.slice(0, 128)
      }
    }
    
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : newValue,
    })
    
    // Real-time validation for the changed field
    if (type !== "checkbox" && name in fieldErrors) {
      const fieldError = validateField(name, newValue)
      setFieldErrors({
        ...fieldErrors,
        [name]: fieldError,
      })
      
      // Update password strength when password changes
      if (name === 'password') {
        const passwordValidation = validatePassword(newValue)
        setPasswordStrength(passwordValidation.strength)
      }
      
      // Validate confirm password when password changes
      if (name === 'password' && formData.confirmPassword) {
        const confirmError = newValue !== formData.confirmPassword ? "Passwords do not match" : ""
        setFieldErrors({
          ...fieldErrors,
          [name]: fieldError,
          confirmPassword: confirmError,
        })
      }
    }
    
    // Clear general error when user starts typing
    if (error) setError(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50/30 to-white flex items-center justify-center p-4 sm:p-6">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-0 w-64 sm:w-96 h-64 sm:h-96 bg-blue-200/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-purple-200/20 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">

        {/* Logo and title */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg sm:text-xl">📝</span>
            </div>
            <span className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              ShipNote
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Create your account</h1>
          <p className="text-sm sm:text-base text-gray-600">Start your free trial today</p>
        </div>

        {/* Signup form */}
        <Card className="p-6 sm:p-8 bg-white/80 backdrop-blur-sm border border-gray-200/50 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* Name fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="firstName" className="text-sm font-medium text-gray-700 flex justify-between">
                  <span>First name <span className="text-red-500">*</span></span>
                  <span className={`text-xs font-normal ${formData.firstName.length >= 19 ? 'text-red-600 font-semibold' : 'text-gray-400'}`}>
                    {formData.firstName.length}/19
                  </span>
                </label>
                <div className="relative">
                  <User className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${fieldErrors.firstName ? 'text-red-400' : 'text-gray-400'}`} />
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-10 py-3 border rounded-xl focus:ring-2 transition-all duration-200 bg-white/50 ${
                      fieldErrors.firstName 
                        ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                        : 'border-gray-200 focus:ring-blue-500 focus:border-transparent'
                    }`}
                    placeholder="John"
                    maxLength={19}
                    required
                  />
                  {formData.firstName && !fieldErrors.firstName && (
                    <CheckCircle2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-500" />
                  )}
                </div>
                {fieldErrors.firstName && (
                  <p className="text-xs text-red-600 flex items-center gap-1 -mt-1">
                    <XCircle className="w-3 h-3" />
                    {fieldErrors.firstName}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="lastName" className="text-sm font-medium text-gray-700 flex justify-between">
                  <span>Last name <span className="text-red-500">*</span></span>
                  <span className={`text-xs font-normal ${formData.lastName.length >= 19 ? 'text-red-600 font-semibold' : 'text-gray-400'}`}>
                    {formData.lastName.length}/19
                  </span>
                </label>
                <div className="relative">
                  <User className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${fieldErrors.lastName ? 'text-red-400' : 'text-gray-400'}`} />
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-10 py-3 border rounded-xl focus:ring-2 transition-all duration-200 bg-white/50 ${
                      fieldErrors.lastName 
                        ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                        : 'border-gray-200 focus:ring-blue-500 focus:border-transparent'
                    }`}
                    placeholder="Doe"
                    maxLength={19}
                    required
                  />
                  {formData.lastName && !fieldErrors.lastName && (
                    <CheckCircle2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-500" />
                  )}
                </div>
                {fieldErrors.lastName && (
                  <p className="text-xs text-red-600 flex items-center gap-1 -mt-1">
                    <XCircle className="w-3 h-3" />
                    {fieldErrors.lastName}
                  </p>
                )}
              </div>
            </div>

            {/* Email field */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${fieldErrors.email ? 'text-red-400' : 'text-gray-400'}`} />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-10 py-3 border rounded-xl focus:ring-2 transition-all duration-200 bg-white/50 ${
                    fieldErrors.email 
                      ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                      : 'border-gray-200 focus:ring-blue-500 focus:border-transparent'
                  }`}
                  placeholder="john@company.com"
                  maxLength={254}
                  required
                />
                {formData.email && !fieldErrors.email && (
                  <CheckCircle2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-500" />
                )}
              </div>
              {fieldErrors.email && (
                <p className="text-xs text-red-600 flex items-center gap-1">
                  <XCircle className="w-3 h-3" />
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Company field */}
            <div className="space-y-2">
              <label htmlFor="company" className="text-sm font-medium text-gray-700 flex justify-between">
                <span>Company <span className="text-red-500">*</span></span>
                <span className={`text-xs font-normal ${formData.company.length >= 40 ? 'text-red-600 font-semibold' : 'text-gray-400'}`}>
                  {formData.company.length}/40
                </span>
              </label>
              <div className="relative">
                <Building className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${fieldErrors.company ? 'text-red-400' : 'text-gray-400'}`} />
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-10 py-3 border rounded-xl focus:ring-2 transition-all duration-200 bg-white/50 ${
                    fieldErrors.company 
                      ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                      : 'border-gray-200 focus:ring-blue-500 focus:border-transparent'
                  }`}
                  placeholder="Your Company"
                  maxLength={40}
                  required
                />
                {formData.company && !fieldErrors.company && (
                  <CheckCircle2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-500" />
                )}
              </div>
              {fieldErrors.company && (
                <p className="text-xs text-red-600 flex items-center gap-1 -mt-1">
                  <XCircle className="w-3 h-3" />
                  {fieldErrors.company}
                </p>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3">
                <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-red-700 text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Password field */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-gray-700">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${fieldErrors.password ? 'text-red-400' : 'text-gray-400'}`} />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:ring-2 transition-all duration-200 bg-white/50 ${
                    fieldErrors.password 
                      ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                      : 'border-gray-200 focus:ring-blue-500 focus:border-transparent'
                  }`}
                  placeholder="Create a strong password"
                  maxLength={128}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              
              {/* Password strength indicator */}
              {formData.password && (
                <div className="space-y-1">
                  <div className="flex gap-1">
                    <div className={`h-1 flex-1 rounded-full transition-colors ${
                      passwordStrength === 'weak' ? 'bg-red-500' :
                      passwordStrength === 'fair' ? 'bg-orange-500' :
                      passwordStrength === 'good' ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`} />
                    <div className={`h-1 flex-1 rounded-full transition-colors ${
                      passwordStrength === 'fair' ? 'bg-orange-500' :
                      passwordStrength === 'good' ? 'bg-yellow-500' :
                      passwordStrength === 'strong' ? 'bg-green-500' :
                      'bg-gray-200'
                    }`} />
                    <div className={`h-1 flex-1 rounded-full transition-colors ${
                      passwordStrength === 'good' ? 'bg-yellow-500' :
                      passwordStrength === 'strong' ? 'bg-green-500' :
                      'bg-gray-200'
                    }`} />
                    <div className={`h-1 flex-1 rounded-full transition-colors ${
                      passwordStrength === 'strong' ? 'bg-green-500' : 'bg-gray-200'
                    }`} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={`text-xs font-medium ${
                      passwordStrength === 'weak' ? 'text-red-600' :
                      passwordStrength === 'fair' ? 'text-orange-600' :
                      passwordStrength === 'good' ? 'text-yellow-600' :
                      'text-green-600'
                    }`}>
                      {passwordStrength === 'weak' ? 'Weak password' :
                       passwordStrength === 'fair' ? 'Fair password' :
                       passwordStrength === 'good' ? 'Good password' :
                       'Strong password'}
                    </span>
                  </div>
                </div>
              )}
              
              {fieldErrors.password && (
                <p className="text-xs text-red-600 flex items-center gap-1">
                  <XCircle className="w-3 h-3" />
                  {fieldErrors.password}
                </p>
              )}
              
              {!fieldErrors.password && !formData.password && (
                <p className="text-xs text-gray-500">
                  Must include uppercase, lowercase, number, and special character (!@#$%^&*)
                </p>
              )}
            </div>

            {/* Confirm Password field */}
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                Confirm password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${fieldErrors.confirmPassword ? 'text-red-400' : 'text-gray-400'}`} />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:ring-2 transition-all duration-200 bg-white/50 ${
                    fieldErrors.confirmPassword 
                      ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                      : 'border-gray-200 focus:ring-blue-500 focus:border-transparent'
                  }`}
                  placeholder="Confirm your password"
                  maxLength={128}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
                {formData.confirmPassword && !fieldErrors.confirmPassword && formData.password === formData.confirmPassword && (
                  <CheckCircle2 className="absolute right-12 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-500" />
                )}
              </div>
              {fieldErrors.confirmPassword && (
                <p className="text-xs text-red-600 flex items-center gap-1">
                  <XCircle className="w-3 h-3" />
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            {/* Terms and conditions */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="agreeToTerms"
                name="agreeToTerms"
                checked={formData.agreeToTerms}
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
                required
              />
              <label htmlFor="agreeToTerms" className="text-sm text-gray-600">
                I agree to the{" "}
                <Link href="/terms" className="text-blue-600 hover:text-blue-700 font-medium">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-blue-600 hover:text-blue-700 font-medium">
                  Privacy Policy
                </Link>
              </label>
            </div>

            {/* Submit button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold py-3 shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Creating account...
                </div>
              ) : (
                'Create account'
              )}
            </Button>
          </form>

          {/* Login link */}
          <div className="text-center mt-6">
            <p className="text-gray-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-blue-600 hover:text-blue-700 font-semibold transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
