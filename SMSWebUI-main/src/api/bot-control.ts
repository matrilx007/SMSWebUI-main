import apiClient from './client'
import type {
  StartBotRequest,
  StopBotRequest,
  RunningBotsResponse,
  StartBotResponse,
  StopBotResponse,
  StopAllBotsResponse,
  BotStatusResponse,
} from './types'

export const botControlApi = {
  // 启动Bot
  async start(request: StartBotRequest): Promise<StartBotResponse> {
    const response = await apiClient.post<StartBotResponse>('/bots/start', request)
    return response
  },

  // 获取运行中的Bot列表
  async getRunningBots(): Promise<RunningBotsResponse> {
    const response = await apiClient.get<RunningBotsResponse>('/bots/running')
    return response
  },

  // 停止Bot
  async stop(request: StopBotRequest): Promise<StopBotResponse> {
    const response = await apiClient.post<StopBotResponse>('/bots/stop', request)
    return response
  },

  // 停止所有Bot
  async stopAll(): Promise<StopAllBotsResponse> {
    const response = await apiClient.post<StopAllBotsResponse>('/bots/stop-all')
    return response
  },

  // 获取Bot状态
  async getStatus(botId: number): Promise<BotStatusResponse> {
    const response = await apiClient.get<BotStatusResponse>(`/bots/status/${botId}`)
    return response
  },

  // 便捷方法：检查Bot是否运行中
  async isRunning(botId: number): Promise<boolean> {
    try {
      const status = await this.getStatus(botId)
      return status.success && status.bot_status?.status === 'running'
    } catch {
      return false
    }
  },

  // 便捷方法：启动Bot（如果未运行）
  async startIfNotRunning(botId: number): Promise<StartBotResponse | null> {
    const isRunning = await this.isRunning(botId)
    if (!isRunning) {
      return await this.start({ bot_id: botId })
    }
    return null
  },

  // 便捷方法：停止Bot（如果正在运行）
  async stopIfRunning(botId: number): Promise<StopBotResponse | null> {
    const isRunning = await this.isRunning(botId)
    if (isRunning) {
      return await this.stop({ bot_id: botId })
    }
    return null
  },
}

export default botControlApi