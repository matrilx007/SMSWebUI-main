import apiClient from './client'
import type {
  ChatRecord,
  CreateChatRecordRequest,
  UpdateChatRecordRequest,
  GetChatRecordsParams,
} from './types'

export const chatRecordsApi = {
  // 获取聊天记录（支持筛选）
  async getAll(params?: GetChatRecordsParams): Promise<ChatRecord[]> {
    const queryParams: Record<string, string> = {}

    if (params?.user_id) {
      queryParams.user_id = params.user_id.toString()
    }
    if (params?.bot_id) {
      queryParams.bot_id = params.bot_id.toString()
    }

    const response = await apiClient.get<ChatRecord[]>('/chat-records', queryParams)
    return response
  },

  // 创建聊天记录
  async create(request: CreateChatRecordRequest): Promise<ChatRecord> {
    const response = await apiClient.post<ChatRecord>('/chat-records', request)
    return response
  },

  // 获取单个聊天记录
  async getById(id: number): Promise<ChatRecord> {
    const response = await apiClient.get<ChatRecord>(`/chat-records/${id}`)
    return response
  },

  // 更新聊天记录
  async update(id: number, request: UpdateChatRecordRequest): Promise<ChatRecord> {
    const response = await apiClient.put<ChatRecord>(`/chat-records/${id}`, request)
    return response
  },

  // 删除聊天记录
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/chat-records/${id}`)
  },

  // 根据用户ID获取聊天记录
  async getByUserId(userId: number): Promise<ChatRecord[]> {
    return this.getAll({ user_id: userId })
  },

  // 根据Bot ID获取聊天记录
  async getByBotId(botId: number): Promise<ChatRecord[]> {
    return this.getAll({ bot_id: botId })
  },

  // 获取用户与特定Bot的聊天记录
  async getByUserAndBot(userId: number, botId: number): Promise<ChatRecord[]> {
    return this.getAll({ user_id: userId, bot_id: botId })
  },
}

export default chatRecordsApi