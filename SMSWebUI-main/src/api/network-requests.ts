import apiClient from './client'
import type {
  NetworkRequest,
  CreateNetworkRequestRequest,
  UpdateNetworkRequestRequest,
  SendNetworkRequestResponse,
  SendAllNetworkRequestsResponse,
  SendNetworkRequestParams,
  SendAllNetworkRequestsParams,
  BatchImportNetworkRequestsResponse,
} from './types'

export const networkRequestsApi = {
  // 获取所有网络请求
  async getAll(): Promise<NetworkRequest[]> {
    const response = await apiClient.get<NetworkRequest[]>('/network-requests')
    return response
  },

  // 创建网络请求
  async create(request: CreateNetworkRequestRequest): Promise<NetworkRequest> {
    const response = await apiClient.post<NetworkRequest>('/network-requests', request)
    return response
  },

  // 获取单个网络请求
  async getById(id: number): Promise<NetworkRequest> {
    const response = await apiClient.get<NetworkRequest>(`/network-requests/${id}`)
    return response
  },

  // 更新网络请求
  async update(id: number, request: UpdateNetworkRequestRequest): Promise<NetworkRequest> {
    const response = await apiClient.put<NetworkRequest>(`/network-requests/${id}`, request)
    return response
  },

  // 删除网络请求
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/network-requests/${id}`)
  },

  // 发送单个网络请求
  async send(id: number, params: SendNetworkRequestParams): Promise<SendNetworkRequestResponse> {
    const response = await apiClient.post<SendNetworkRequestResponse>(`/network-requests/${id}/send`, params)
    return response
  },

  // 发送所有网络请求
  async sendAll(params: SendAllNetworkRequestsParams): Promise<SendAllNetworkRequestsResponse> {
    const response = await apiClient.post<SendAllNetworkRequestsResponse>('/network-requests/send-all', params)
    return response
  },

  // 下载批量导入模板
  async downloadTemplate(): Promise<Blob> {
    const response = await fetch(`${apiClient.baseURL}network-requests/template`, {
      method: 'GET',
      headers: {
        'Authorization': apiClient.defaultHeaders['Authorization'] || '',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to download template: ${response.statusText}`)
    }

    return response.blob()
  },

  // 批量导入网络请求
  async batchImport(file: File): Promise<BatchImportNetworkRequestsResponse> {
    const formData = new FormData()
    formData.append('file', file)

    const response = await apiClient.post<BatchImportNetworkRequestsResponse>('/network-requests/batch-import', formData)
    return response
  },
}

export default networkRequestsApi