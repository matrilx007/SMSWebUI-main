import { apiClient } from './client'
import type {
  ProxyPool,
  CreateProxyPoolRequest,
  UpdateProxyPoolRequest,
  ProxyType,
  BatchImportProxyPoolsResponse,
} from './types'

// 获取代理池查询参数
export interface GetProxyPoolsParams {
  enabled?: boolean
  is_active?: boolean
  proxy_type?: ProxyType
}

class ProxyPoolsApi {
  // 获取所有代理池
  async getProxyPools(params?: GetProxyPoolsParams): Promise<ProxyPool[]> {
    const queryParams: Record<string, string> = {}

    if (params?.enabled !== undefined) {
      queryParams.enabled = params.enabled.toString()
    }

    if (params?.is_active !== undefined) {
      queryParams.is_active = params.is_active.toString()
    }

    if (params?.proxy_type) {
      queryParams.proxy_type = params.proxy_type
    }

    return apiClient.get<ProxyPool[]>('proxy-pools', queryParams)
  }

  // 获取单个代理池
  async getProxyPool(id: number): Promise<ProxyPool> {
    return apiClient.get<ProxyPool>(`proxy-pools/${id}`)
  }

  // 创建代理池
  async createProxyPool(data: CreateProxyPoolRequest): Promise<ProxyPool> {
    return apiClient.post<ProxyPool>('proxy-pools', data)
  }

  // 更新代理池
  async updateProxyPool(id: number, data: UpdateProxyPoolRequest): Promise<ProxyPool> {
    return apiClient.put<ProxyPool>(`proxy-pools/${id}`, data)
  }

  // 删除代理池
  async deleteProxyPool(id: number): Promise<{ message: string }> {
    return apiClient.delete<{ message: string }>(`proxy-pools/${id}`)
  }

  // 下载批量导入模板
  async downloadTemplate(): Promise<Blob> {
    const response = await fetch(`${apiClient.baseURL}proxy-pools/template`, {
      method: 'GET',
      headers: {
        'Authorization': apiClient.defaultHeaders['Authorization'] || '',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to download template: ${response.statusText}`)
    }

    return response.blob()
  }

  // 批量导入代理池
  async batchImport(file: File): Promise<BatchImportProxyPoolsResponse> {
    const formData = new FormData()
    formData.append('file', file)

    return apiClient.post<BatchImportProxyPoolsResponse>('proxy-pools/batch-import', formData)
  }
}

// 导出代理池API实例
const proxyPoolsApi = new ProxyPoolsApi()
export default proxyPoolsApi