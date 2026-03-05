// API 响应基础类型
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  code?: number
}

// 用户信息类型
export interface User {
  id: string
  username: string
  email: string
  avatar?: string
  createdAt: string
}

// 登录请求参数
export interface LoginRequest extends Record<string, unknown> {
  username: string
  password: string
}

// 登录响应数据
export interface LoginResponse {
  user: User
  token: string
  refreshToken: string
}

// 刷新令牌请求参数
export interface RefreshTokenRequest extends Record<string, unknown> {
  refreshToken: string
}

// API 错误类型
export interface ApiError {
  message: string
  code: number
  details?: Record<string, unknown>
}

// ===== SMS Bot API 类型定义 =====

// 网络请求管理
export interface NetworkRequest {
  id: number
  name: string
  raw_data: string
  is_alive: boolean
  created_at: string
  updated_at: string
  last_response?: string | null
}

export interface CreateNetworkRequestRequest extends Record<string, unknown> {
  name: string
  raw_data: string
}

export interface UpdateNetworkRequestRequest extends Record<string, unknown> {
  name?: string
  raw_data?: string
}

// 网络请求响应数据
export interface NetworkRequestResponse {
  success: boolean
  status_code?: number
  headers?: Record<string, string>
  content?: string
  url?: string
  method?: string
  request_id?: number
  request_name?: string
  error?: string
  error_type?: string
  batch_index?: number
  batch_total?: number
}

// 发送网络请求响应
export interface SendNetworkRequestResponse {
  success: boolean
  message: string
  result: NetworkRequestResponse
}

// 发送网络请求参数
export interface SendNetworkRequestParams extends Record<string, unknown> {
  placeholder_text: string
}

// 发送所有网络请求响应
export interface SendAllNetworkRequestsResponse {
  success: boolean
  message: string
  summary: {
    total: number
    successful: number
    failed: number
  }
  results: NetworkRequestResponse[]
}

// 发送所有网络请求参数
export interface SendAllNetworkRequestsParams extends Record<string, unknown> {
  placeholder_text: string
}

// TG Bot 数据管理
export interface TelegramBot {
  id: number
  name: string
  token: string
  username?: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateTelegramBotRequest extends Record<string, unknown> {
  name: string
  token: string
  username?: string
  description?: string
  is_active?: boolean
}

export interface UpdateTelegramBotRequest extends Record<string, unknown> {
  name?: string
  token?: string
  username?: string
  description?: string
  is_active?: boolean
}

// 用户管理
export interface TelegramUser {
  id: number
  telegram_id: number
  username?: string
  first_name?: string
  last_name?: string
  language_code?: string
  is_bot: boolean
  is_active: boolean
  quota: number
  created_at: string
  updated_at: string
}

export interface CreateTelegramUserRequest extends Record<string, unknown> {
  telegram_id: number
  username?: string
  first_name?: string
  last_name?: string
  language_code?: string
  is_bot?: boolean
  is_active?: boolean
  quota?: number
}

export interface UpdateTelegramUserRequest extends Record<string, unknown> {
  username?: string
  first_name?: string
  last_name?: string
  language_code?: string
  is_bot?: boolean
  is_active?: boolean
  quota?: number
}

// 聊天记录管理
export interface ChatRecord {
  id: number
  user_id: number
  bot_id: number
  message_id?: number
  message_type: string
  content: string
  is_from_user: boolean
  created_at: string
}

export interface CreateChatRecordRequest extends Record<string, unknown> {
  user_id: number
  bot_id: number
  message_id?: number
  message_type: string
  content: string
  is_from_user: boolean
}

export interface UpdateChatRecordRequest extends Record<string, unknown> {
  message_type?: string
  content?: string
  is_from_user?: boolean
}

export interface GetChatRecordsParams {
  user_id?: number
  bot_id?: number
}

// Bot 运行管理
export interface StartBotRequest extends Record<string, unknown> {
  bot_id: number
}

export interface StopBotRequest extends Record<string, unknown> {
  bot_id: number
}

export interface BotStatus {
  bot_id: number
  bot_name: string
  bot_username?: string
  status: string
  start_time?: number
  thread_alive: boolean
  error?: string
}

export interface RunningBotsResponse {
  success: boolean
  running_bots: BotStatus[]
  total_count: number
}

export interface StartBotResponse {
  success: boolean
  message: string
  bot_id: number
  bot_name: string
  bot_username?: string
}

export interface StopBotResponse {
  success: boolean
  message: string
  bot_id: number
  bot_name: string
}

export interface StopAllBotsResponse {
  success: boolean
  message: string
  stopped_bots: Array<{
    bot_id: number
    bot_name: string
  }>
  failed_bots: Array<{
    bot_id: number
    bot_name: string
    error: string
  }>
  stopped_count: number
  failed_count: number
}

export interface BotStatusResponse {
  success: boolean
  bot_status?: BotStatus
  error?: string
  error_type?: string
}

// 系统管理
export interface InitDbResponse {
  message: string
  error?: string
}

// ===== 代理池管理 API 类型定义 =====

// 代理池类型枚举
export type ProxyType = 'http' | 'https' | 'socks4' | 'socks5'

// 代理池数据结构
export interface ProxyPool {
  id: number
  name: string
  proxy_type: ProxyType
  host: string
  port: number
  username?: string | null
  password?: string | null
  enabled: boolean
  is_active: boolean
  last_used?: string | null
  success_count: number
  failure_count: number
  response_time?: number | null
  created_at: string
  updated_at: string
}

// 创建代理池请求参数
export interface CreateProxyPoolRequest extends Record<string, unknown> {
  name: string
  proxy_type: ProxyType
  host: string
  port: number
  username?: string
  password?: string
  enabled?: boolean
}

// 更新代理池请求参数
export interface UpdateProxyPoolRequest extends Record<string, unknown> {
  name?: string
  proxy_type?: ProxyType
  host?: string
  port?: number
  username?: string
  password?: string
  enabled?: boolean
  response_time?: number
}

// ===== 批量导入 API 类型定义 =====

// 网络请求批量导入响应
export interface BatchImportNetworkRequestsResponse {
  success: boolean
  message: string
  imported_count: number
  total_requests: number
  parse_errors: string[]
  import_errors: string[]
}

// 代理池批量导入响应
export interface BatchImportProxyPoolsResponse {
  success: boolean
  message: string
  imported_count: number
  total_proxies: number
  parse_errors: string[]
  import_errors: string[]
}

// 批量导入错误响应
export interface BatchImportErrorResponse {
  success: false
  error: string
  error_type: 'validation_error' | 'parsing_error' | 'database_error' | 'server_error'
  parse_errors?: string[]
}

// ===== 兑换卡管理 API 类型定义 =====

// 兑换卡数据结构
export interface RedeemCard {
  id: number
  card_code?: string // 完整卡密（仅在生成和详情接口返回）
  card_code_masked?: string // 脱敏卡密（列表接口返回）
  quota_amount: number
  expires_at: string
  is_used: boolean
  used_by_user_id: number | null
  used_at: string | null
  created_at: string
  updated_at: string
}

// 分页信息
export interface Pagination {
  page: number
  per_page: number
  total: number
  pages: number
  has_prev: boolean
  has_next: boolean
}

// 获取兑换卡列表响应
export interface GetRedeemCardsResponse {
  success: boolean
  cards: RedeemCard[]
  pagination: Pagination
}

// 获取兑换卡列表查询参数
export interface GetRedeemCardsParams {
  is_used?: boolean
  is_expired?: boolean
  page?: number
  per_page?: number
}

// 创建兑换卡请求参数
export interface CreateRedeemCardsRequest extends Record<string, unknown> {
  quota_amount: number
  expires_in_days: number
  count?: number
}

// 创建兑换卡响应
export interface CreateRedeemCardsResponse {
  success: boolean
  message: string
  created_count: number
  cards: RedeemCard[]
}

// 兑换卡详情响应
export interface RedeemCardDetailResponse {
  success: boolean
  card: RedeemCard
}

// 管理员代理兑换请求参数
export interface AdminRedeemRequest extends Record<string, unknown> {
  card_code: string
  user_id: number
}

// 用户兑换请求参数
export interface UserRedeemRequest extends Record<string, unknown> {
  card_code: string
  telegram_id: number
}

// 兑换响应
export interface RedeemResponse {
  success: boolean
  message: string
  quota_added?: number
  new_quota?: number
  card: RedeemCard
  user: {
    id: number
    telegram_id: number
    username?: string
    current_quota: number
  }
}

// 兑换卡统计信息
export interface RedeemCardStats {
  total_cards: number
  used_cards: number
  expired_cards: number
  valid_cards: number
  usage_rate: number
  quota_stats: {
    total_quota_issued: number
    used_quota: number
    remaining_quota: number
    expired_quota: number
  }
}

// 兑换卡统计响应
export interface RedeemCardStatsResponse {
  success: boolean
  stats: RedeemCardStats
}

// 清理过期卡密响应
export interface CleanupExpiredCardsResponse {
  success: boolean
  message: string
  deleted_count: number
}

// 删除兑换卡响应
export interface DeleteRedeemCardResponse {
  success: boolean
  message: string
}

// ===== 脚本管理 API 类型定义 =====

// 脚本数据结构
export interface Script {
  id: number
  name: string
  content: string
  is_available: boolean
  enabled: boolean
  last_output: string | null
  created_at: string
  updated_at: string
}

// 获取脚本列表响应
export interface GetScriptsResponse {
  success: boolean
  scripts: Script[]
  pagination: Pagination
}

// 获取脚本列表查询参数
export interface GetScriptsParams {
  enabled?: boolean
  is_available?: boolean
  page?: number
  per_page?: number
}

// 创建脚本请求参数
export interface CreateScriptRequest extends Record<string, unknown> {
  name: string
  content: string
  is_available?: boolean
  enabled?: boolean
}

// 创建脚本响应
export interface CreateScriptResponse {
  success: boolean
  message: string
  script: Script
}

// 更新脚本请求参数
export interface UpdateScriptRequest extends Record<string, unknown> {
  name?: string
  content?: string
  is_available?: boolean
  enabled?: boolean
}

// 更新脚本响应
export interface UpdateScriptResponse {
  success: boolean
  message: string
  script: Script
}

// 脚本详情响应
export interface ScriptDetailResponse {
  success: boolean
  script: Script
}

// 删除脚本响应
export interface DeleteScriptResponse {
  success: boolean
  message: string
}

// 脚本执行结果
export interface ScriptExecutionResult {
  script: {
    id: number
    name: string
    enabled: boolean
    is_available: boolean
  }
  execution: {
    success: boolean
    output: string
    error: string
    executed_at: string
  }
}

// 单个脚本执行请求参数
export interface ExecuteScriptRequest extends Record<string, unknown> {
  txt?: string
}

// 批量执行脚本请求参数
export interface ExecuteAllScriptsRequest extends Record<string, unknown> {
  txt?: string
}

// 单个脚本执行响应
export interface ExecuteScriptResponse {
  success: boolean
  message: string
  output?: string
  error_detail?: string
  script: {
    id: number
    name: string
    last_output: string | null
  }
}

// 批量执行脚本响应
export interface ExecuteAllScriptsResponse {
  success: boolean
  message: string
  results: ScriptExecutionResult[]
}