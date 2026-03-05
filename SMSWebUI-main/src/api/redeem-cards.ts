import apiClient from './client'
import type {
  GetRedeemCardsResponse,
  GetRedeemCardsParams,
  CreateRedeemCardsRequest,
  CreateRedeemCardsResponse,
  RedeemCardDetailResponse,
  AdminRedeemRequest,
  UserRedeemRequest,
  RedeemResponse,
  RedeemCardStatsResponse,
  CleanupExpiredCardsResponse,
  DeleteRedeemCardResponse,
} from './types'

export const redeemCardsApi = {
  // 获取兑换卡列表
  async getCards(params?: GetRedeemCardsParams): Promise<GetRedeemCardsResponse> {
    const queryParams: Record<string, string> = {}

    if (params?.is_used !== undefined) {
      queryParams.is_used = params.is_used.toString()
    }

    if (params?.is_expired !== undefined) {
      queryParams.is_expired = params.is_expired.toString()
    }

    if (params?.page !== undefined) {
      queryParams.page = params.page.toString()
    }

    if (params?.per_page !== undefined) {
      queryParams.per_page = params.per_page.toString()
    }

    return apiClient.get<GetRedeemCardsResponse>('/redeem-cards', queryParams)
  },

  // 批量生成兑换卡
  async createCards(request: CreateRedeemCardsRequest): Promise<CreateRedeemCardsResponse> {
    return apiClient.post<CreateRedeemCardsResponse>('/redeem-cards', request)
  },

  // 获取单个兑换卡详情
  async getCardDetail(cardId: number): Promise<RedeemCardDetailResponse> {
    return apiClient.get<RedeemCardDetailResponse>(`/redeem-cards/${cardId}`)
  },

  // 删除兑换卡
  async deleteCard(cardId: number): Promise<DeleteRedeemCardResponse> {
    return apiClient.delete<DeleteRedeemCardResponse>(`/redeem-cards/${cardId}`)
  },

  // 管理员代理兑换
  async adminRedeem(request: AdminRedeemRequest): Promise<RedeemResponse> {
    return apiClient.post<RedeemResponse>('/redeem-cards/redeem', request)
  },

  // 用户兑换卡密
  async userRedeem(request: UserRedeemRequest): Promise<RedeemResponse> {
    return apiClient.post<RedeemResponse>('/users/redeem', request)
  },

  // 获取统计信息
  async getStats(): Promise<RedeemCardStatsResponse> {
    return apiClient.get<RedeemCardStatsResponse>('/redeem-cards/stats')
  },

  // 清理过期卡密
  async cleanupExpired(): Promise<CleanupExpiredCardsResponse> {
    return apiClient.delete<CleanupExpiredCardsResponse>('/redeem-cards/cleanup')
  },
}

export default redeemCardsApi