import apiClient from './client'
import type {
  TelegramUser,
  CreateTelegramUserRequest,
  UpdateTelegramUserRequest,
} from './types'

export const usersApi = {
  // 获取所有用户
  async getAll(): Promise<TelegramUser[]> {
    const response = await apiClient.get<TelegramUser[]>('/users')
    return response
  },

  // 创建用户
  async create(request: CreateTelegramUserRequest): Promise<TelegramUser> {
    const response = await apiClient.post<TelegramUser>('/users', request)
    return response
  },

  // 获取单个用户
  async getById(id: number): Promise<TelegramUser> {
    const response = await apiClient.get<TelegramUser>(`/users/${id}`)
    return response
  },

  // 更新用户
  async update(id: number, request: UpdateTelegramUserRequest): Promise<TelegramUser> {
    const response = await apiClient.put<TelegramUser>(`/users/${id}`, request)
    return response
  },

  // 删除用户
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/users/${id}`)
  },
}

export default usersApi