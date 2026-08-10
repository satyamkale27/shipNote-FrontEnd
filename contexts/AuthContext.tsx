"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { apiClient } from '@/lib/api'
import { useRouter } from 'next/navigation'

interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  name: string
  company?: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (firstName: string, lastName: string, email: string, password: string, company: string) => Promise<void>
  logout: () => void
  updateUser: (updatedUser: User) => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const loadUserFromStorage = async () => {
      setIsLoading(true)
      const storedToken = getCookie('authToken')
      if (storedToken) {
        apiClient.setToken(storedToken)
        setToken(storedToken)
        try {
          const fetchedUser = await apiClient.getMe()
          setUser(fetchedUser)
        } catch (error) {
          console.error('Failed to fetch user with stored token:', error)
          clearAuth()
        }
      }
      setIsLoading(false)
    }
    loadUserFromStorage()
  }, [])

  const setAuthCookies = (newToken: string) => {
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    setCookie('authToken', newToken, expires)
    apiClient.setToken(newToken)
    setToken(newToken)
  }

  const clearAuthCookies = () => {
    deleteCookie('authToken')
    apiClient.clearToken()
    setToken(null)
    setUser(null)
    
    // Clear user-specific localStorage data
    if (typeof window !== 'undefined' && user) {
      // Clear user-specific drafts
      localStorage.removeItem(`changelog-drafts-${user.email}`)
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const { user: loggedInUser, token: newToken } = await apiClient.login(email, password)
      setUser(loggedInUser)
      setAuthCookies(newToken)
      
      // Migrate old drafts to user-specific key (one-time migration)
      if (typeof window !== 'undefined') {
        const oldDraftsKey = 'changelog-drafts'
        const oldDrafts = localStorage.getItem(oldDraftsKey)
        const newDraftsKey = `changelog-drafts-${loggedInUser.email}`
        const newDrafts = localStorage.getItem(newDraftsKey)
        
        // If old drafts exist and no new drafts, migrate them
        if (oldDrafts && !newDrafts) {
          localStorage.setItem(newDraftsKey, oldDrafts)
        }
        // Clean up old key
        localStorage.removeItem(oldDraftsKey)
      }
    } catch (error) {
      clearAuthCookies()
      throw error
    }
  }

  const register = async (firstName: string, lastName: string, email: string, password: string, company: string) => {
    try {
      const { user: registeredUser, token: newToken } = await apiClient.register(firstName, lastName, email, password, company)
      setUser(registeredUser)
      setAuthCookies(newToken)
    } catch (error) {
      clearAuthCookies()
      throw error
    }
  }

  const logout = () => {
    clearAuthCookies()
    router.push('/')
  }

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser)
  }

  const getCookie = (name: string): string | null => {
    if (typeof document === 'undefined') return null
    const nameEQ = name + '='
    const ca = document.cookie.split(';')
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i]
      while (c.charAt(0) === ' ') c = c.substring(1, c.length)
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length)
    }
    return null
  }

  const setCookie = (name: string, value: string, expires: Date) => {
    if (typeof document === 'undefined') return
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;secure;samesite=strict`
  }

  const deleteCookie = (name: string) => {
    if (typeof document === 'undefined') return
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;secure;samesite=strict`
  }

  const clearAuth = () => {
    setUser(null)
    setToken(null)
    apiClient.clearToken()
    deleteCookie('authToken')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, updateUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
