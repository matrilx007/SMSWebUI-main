import apiClient from './client'
import type { LoginRequest } from './types'

// 认证API响应类型
interface AuthLoginResponse {
  success: boolean
  message: string
  token: string
  expires_in: number
  user: {
    username: string
  }
}

interface AuthVerifyResponse {
  success: boolean
  message: string
  user: {
    username: string
  }
}

interface AuthLogoutResponse {
  success: boolean
  message: string
  user: {
    username: string
  }
}

// 认证相关 API
export const authApi = {
  // 登录
  async login(credentials: LoginRequest): Promise<AuthLoginResponse> {
    const response = await apiClient.post<AuthLoginResponse>('auth/login', credentials)

    // 登录成功后设置令牌
    if (response?.success && response.token) {
      apiClient.setAuthToken(response.token)
      // 保存到本地存储
      localStorage.setItem('jwt_token', response.token)
      localStorage.setItem('user', JSON.stringify(response.user))
    }

    return response
  },

  // 验证token
  async verify(): Promise<AuthVerifyResponse> {
    return await apiClient.get<AuthVerifyResponse>('auth/verify')
  },

  // 注销
  async logout(): Promise<AuthLogoutResponse> {
    try {
      // 调用服务器注销接口
      const response = await apiClient.post<AuthLogoutResponse>('auth/logout')

      // 清理本地状态
      this.clearAuthState()

      return response
    } catch (error) {
      // 即使服务器返回错误，也要清理本地状态
      console.warn('Server logout failed:', error)
      this.clearAuthState()
      throw error
    }
  },

  // 检查本地是否有token
  hasToken(): boolean {
    return !!localStorage.getItem('jwt_token')
  },

  // 获取本地存储的用户信息
  getCurrentUser(): { username: string } | null {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        return JSON.parse(userStr)
      } catch {
        return null
      }
    }
    return null
  },

  // 清理认证状态
  clearAuthState(): void {
    apiClient.removeAuthToken()
    localStorage.removeItem('jwt_token')
    localStorage.removeItem('user')
  },

  // 初始化（页面加载时调用）
  initialize(): void {
    const token = localStorage.getItem('jwt_token')
    if (token) {
      apiClient.setAuthToken(token)
    }
  },

  // 检查认证状态
  async checkAuth(): Promise<boolean> {
    if (!this.hasToken()) {
      return false
    }

    try {
      await this.verify()
      return true
    } catch {
      // token无效，清理本地状态
      this.clearAuthState()
      return false
    }
  },
}

export default authApi