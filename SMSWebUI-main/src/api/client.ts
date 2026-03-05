import type { ApiError } from './types'

// API 基础配置
const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
}

// API 错误处理
export class ApiErrorHandler extends Error {
  code: number
  details?: Record<string, unknown>

  constructor(error: ApiError) {
    super(error.message)
    this.name = 'ApiError'
    this.code = error.code
    this.details = error.details
  }
}

// HTTP 请求方法
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

interface RequestOptions {
  method?: HttpMethod
  headers?: Record<string, string>
  body?: Record<string, unknown> | string | FormData
  params?: Record<string, string>
}

// API 客户端类
class ApiClient {
  private _baseURL: string
  private _defaultHeaders: Record<string, string>

  constructor() {
    const rawBase = API_CONFIG.baseURL || "/api/"

    // 允许配置为 "/api/" 这种相对路径
    if (rawBase.startsWith("/")) {
      this._baseURL = `${window.location.origin}${rawBase}`
    } else {
      this._baseURL = rawBase
    }

    // 保证末尾有 /
    if (!this._baseURL.endsWith("/")) this._baseURL += "/"

    this._defaultHeaders = API_CONFIG.headers
  }


  // 设置认证令牌
  setAuthToken(token: string) {
    this._defaultHeaders['Authorization'] = `Bearer ${token}`
  }

  // 移除认证令牌
  removeAuthToken() {
    delete this._defaultHeaders['Authorization']
  }

  // 获取基础URL
  get baseURL() {
    return this._baseURL
  }

  // 获取默认头部
  get defaultHeaders() {
    return this._defaultHeaders
  }

  // 构建完整URL
  private buildUrl(endpoint: string, params?: Record<string, string>): string {
    const cleanEndpoint = endpoint.replace(/^\/+/, "") // 去掉前导 /
    const url = new URL(cleanEndpoint, this._baseURL)

    if (params) {
      Object.entries(params).forEach(([key, value]) => url.searchParams.append(key, value))
    }

    return url.toString()
  }

  // 通用请求方法
  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', headers = {}, body, params } = options

    const url = this.buildUrl(endpoint, params)

    // 当body是FormData时，不要设置Content-Type，让浏览器自动处理
    const requestHeaders = body instanceof FormData
      ? { ...this._defaultHeaders, ...headers }
      : { ...this._defaultHeaders, ...headers }

    // 移除FormData请求的Content-Type，让浏览器自动设置
    if (body instanceof FormData && requestHeaders['Content-Type']) {
      delete requestHeaders['Content-Type']
    }

    try {
      const requestBody = body ?
        (body instanceof FormData || typeof body === 'string' ? body : JSON.stringify(body))
        : undefined

      const response = await fetch(url, {
        method,
        headers: requestHeaders,
        body: requestBody,
      })

      const data = await response.json() as T

      if (!response.ok) {
        throw new ApiErrorHandler({
          message: `HTTP ${response.status}: ${response.statusText}`,
          code: response.status,
          details: data as Record<string, unknown>,
        })
      }

      return data
    } catch (error) {
      if (error instanceof ApiErrorHandler) {
        throw error
      }

      // 网络错误或其他错误
      throw new ApiErrorHandler({
        message: error instanceof Error ? error.message : '网络请求失败',
        code: 0,
        details: error as Record<string, unknown>,
      })
    }
  }

  // GET 请求
  async get<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', params })
  }

  // POST 请求
  async post<T>(endpoint: string, body?: Record<string, unknown> | string | FormData): Promise<T> {
    return this.request<T>(endpoint, { method: 'POST', body })
  }

  // PUT 请求
  async put<T>(endpoint: string, body?: Record<string, unknown> | string | FormData): Promise<T> {
    return this.request<T>(endpoint, { method: 'PUT', body })
  }

  // DELETE 请求
  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }

  // PATCH 请求
  async patch<T>(endpoint: string, body?: Record<string, unknown> | string | FormData): Promise<T> {
    return this.request<T>(endpoint, { method: 'PATCH', body })
  }
}

// 导出API客户端实例
export const apiClient = new ApiClient()
export default apiClient