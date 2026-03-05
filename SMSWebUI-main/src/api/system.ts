import apiClient from './client'
import type {
  InitDbResponse,
} from './types'

export const systemApi = {
  // 初始化数据库
  async initDatabase(): Promise<InitDbResponse> {
    const response = await apiClient.post<InitDbResponse>('/init-db')
    return response
  },

  // 健康检查（可选添加）
  async healthCheck(): Promise<{ status: string; message: string }> {
    try {
      const response = await apiClient.get<{ status: string; message: string }>('/health')
      return response
    } catch {
      return { status: 'error', message: 'API服务器无响应' }
    }
  },
}

export default systemApi