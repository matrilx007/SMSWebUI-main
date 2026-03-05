import { apiClient } from './client'
import type {
  GetScriptsResponse,
  GetScriptsParams,
  CreateScriptRequest,
  CreateScriptResponse,
  UpdateScriptRequest,
  UpdateScriptResponse,
  ScriptDetailResponse,
  DeleteScriptResponse,
  ExecuteScriptRequest,
  ExecuteScriptResponse,
  ExecuteAllScriptsRequest,
  ExecuteAllScriptsResponse
} from './types'

/**
 * 脚本管理 API
 */
export const scriptsApi = {
  /**
   * 获取脚本列表
   */
  getScripts: (params?: GetScriptsParams): Promise<GetScriptsResponse> => {
    const queryParams = new URLSearchParams()

    if (params?.enabled !== undefined) {
      queryParams.append('enabled', params.enabled.toString())
    }
    if (params?.is_available !== undefined) {
      queryParams.append('is_available', params.is_available.toString())
    }
    if (params?.page !== undefined) {
      queryParams.append('page', params.page.toString())
    }
    if (params?.per_page !== undefined) {
      queryParams.append('per_page', params.per_page.toString())
    }

    const url = queryParams.toString() ? `/scripts?${queryParams.toString()}` : '/scripts'
    return apiClient.get<GetScriptsResponse>(url)
  },

  /**
   * 获取单个脚本详情
   */
  getScript: (id: number): Promise<ScriptDetailResponse> => {
    return apiClient.get<ScriptDetailResponse>(`/scripts/${id}`)
  },

  /**
   * 创建新脚本
   */
  createScript: (data: CreateScriptRequest): Promise<CreateScriptResponse> => {
    return apiClient.post<CreateScriptResponse>('/scripts', data)
  },

  /**
   * 更新脚本
   */
  updateScript: (id: number, data: UpdateScriptRequest): Promise<UpdateScriptResponse> => {
    return apiClient.put<UpdateScriptResponse>(`/scripts/${id}`, data)
  },

  /**
   * 删除脚本
   */
  deleteScript: (id: number): Promise<DeleteScriptResponse> => {
    return apiClient.delete<DeleteScriptResponse>(`/scripts/${id}`)
  },

  /**
   * 执行单个脚本
   */
  executeScript: (id: number, data?: ExecuteScriptRequest): Promise<ExecuteScriptResponse> => {
    return apiClient.post<ExecuteScriptResponse>(`/scripts/${id}/execute`, data || {})
  },

  /**
   * 批量执行所有脚本
   */
  executeAllScripts: (data?: ExecuteAllScriptsRequest): Promise<ExecuteAllScriptsResponse> => {
    return apiClient.post<ExecuteAllScriptsResponse>('/scripts/execute-all', data || {})
  }
}