"use client"

import React, { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/auth-context'

interface ProtectedRouteProps {
  children: React.ReactNode
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // 保存当前路径，登录后重定向回来
      navigate('/login', {
        state: { from: location.pathname },
        replace: true
      })
    }
  }, [isAuthenticated, isLoading, navigate, location])

  // 显示加载状态
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-white/70 text-lg">Loading...</p>
        </div>
      </div>
    )
  }

  // 如果已认证，显示子组件
  if (isAuthenticated) {
    return <>{children}</>
  }

  // 如果未认证，显示空内容（会被重定向到登录页）
  return null
}

export default ProtectedRoute