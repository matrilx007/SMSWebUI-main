"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Gift, CheckCircle, Clock, XCircle, TrendingUp } from "lucide-react"

import { redeemCardsApi } from "@/api"
import type { RedeemCardStats } from "@/api/types"

interface RedeemCardStatsCardProps {
  refreshTrigger: number
}

export function RedeemCardStatsCard({ refreshTrigger }: RedeemCardStatsCardProps) {
  const [stats, setStats] = React.useState<RedeemCardStats | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true)
        const response = await redeemCardsApi.getStats()
        setStats(response.stats)
      } catch (err) {
        console.error("加载统计信息失败:", err)
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [refreshTrigger])

  if (loading || !stats) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">加载中...</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">-</div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      {/* 总卡数 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">总卡数</CardTitle>
          <Gift className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.total_cards.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            系统中的所有兑换卡
          </p>
        </CardContent>
      </Card>

      {/* 已使用 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">已使用</CardTitle>
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.used_cards.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            使用率 {stats.usage_rate.toFixed(1)}%
          </p>
        </CardContent>
      </Card>

      {/* 有效卡数 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">有效卡数</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.valid_cards.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            未使用且未过期
          </p>
        </CardContent>
      </Card>

      {/* 已过期 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">已过期</CardTitle>
          <XCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.expired_cards.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            过期未使用的卡
          </p>
        </CardContent>
      </Card>

      {/* 总额度 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">总发放额度</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {stats.quota_stats.total_quota_issued.toLocaleString()}
          </div>
          <p className="text-xs text-muted-foreground">
            已使用 {stats.quota_stats.used_quota.toLocaleString()}
          </p>
        </CardContent>
      </Card>

      {/* 额度统计详情 */}
      <Card className="md:col-span-2 lg:col-span-5">
        <CardHeader>
          <CardTitle className="text-lg">额度统计</CardTitle>
          <CardDescription>
            兑换卡额度的详细分布情况
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">已使用额度</div>
              <div className="text-lg font-bold">{stats.quota_stats.used_quota.toLocaleString()}</div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gray-600 h-2 rounded-full"
                  style={{
                    width: `${(stats.quota_stats.used_quota / stats.quota_stats.total_quota_issued) * 100}%`
                  }}
                ></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">剩余额度</div>
              <div className="text-lg font-bold">{stats.quota_stats.remaining_quota.toLocaleString()}</div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gray-500 h-2 rounded-full"
                  style={{
                    width: `${(stats.quota_stats.remaining_quota / stats.quota_stats.total_quota_issued) * 100}%`
                  }}
                ></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">过期额度</div>
              <div className="text-lg font-bold">{stats.quota_stats.expired_quota.toLocaleString()}</div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gray-400 h-2 rounded-full"
                  style={{
                    width: `${(stats.quota_stats.expired_quota / stats.quota_stats.total_quota_issued) * 100}%`
                  }}
                ></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}