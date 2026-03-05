import apiClient from './client'
import type {
  TelegramBot,
  CreateTelegramBotRequest,
  UpdateTelegramBotRequest,
} from './types'

export const botsApi = {
  // 获取所有Bot
  async getAll(): Promise<TelegramBot[]> {
    const response = await apiClient.get<TelegramBot[]>('/bots')
    return response
  },

  // 创建Bot
  async create(request: CreateTelegramBotRequest): Promise<TelegramBot> {
    const response = await apiClient.post<TelegramBot>('/bots', request)
    return response
  },

  // 获取单个Bot
  async getById(id: number): Promise<TelegramBot> {
    const response = await apiClient.get<TelegramBot>(`/bots/${id}`)
    return response
  },

  // 更新Bot
  async update(id: number, request: UpdateTelegramBotRequest): Promise<TelegramBot> {
    const response = await apiClient.put<TelegramBot>(`/bots/${id}`, request)
    return response
  },

  // 删除Bot
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/bots/${id}`)
  },
}

export default botsApi