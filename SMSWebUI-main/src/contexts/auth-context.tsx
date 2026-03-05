"use client"

import React, { createContext, useContext, useEffect, useState } from 'react'
import authApi from '@/api/auth'

interface AuthUser {
  username: string
}

interface AuthContextType {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  checkAuth: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const isAuthenticated = !!user

  // 初始化认证状态
  useEffect(() => {
    const initAuth = async () => {
      try {
        // 初始化API客户端
        authApi.initialize()

        // 检查本地是否有用户信息
        const localUser = authApi.getCurrentUser()
        if (localUser) {
          // 验证token是否仍然有效
          const isValid = await authApi.checkAuth()
          if (isValid) {
            setUser(localUser)
          } else {
            // token无效，清理状态
            authApi.clearAuthState()
          }
        }
      } catch (error) {
        console.error('Auth initialization failed:', error)
        authApi.clearAuthState()
      } finally {
        setIsLoading(false)
      }
    }

    initAuth()
  }, [])

  const login = async (username: string, password: string): Promise<void> => {
    setIsLoading(true)
    try {
      const response = await authApi.login({ username, password })

      if (response.success) {
        setUser(response.user)
      } else {
        throw new Error(response.message || '登录失败')
      }
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async (): Promise<void> => {
    setIsLoading(true)
    try {
      await authApi.logout()
    } catch (error) {
      console.error('Logout failed:', error)
      // 即使注销失败也要清理本地状态
    } finally {
      setUser(null)
      setIsLoading(false)
    }
  }

  const checkAuth = async (): Promise<void> => {
    try {
      const isValid = await authApi.checkAuth()
      if (!isValid && user) {
        // token失效，清理用户状态
        setUser(null)
      }
    } catch (error) {
      console.error('Auth check failed:', error)
      setUser(null)
    }
  }

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    checkAuth,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext