"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Trash2 } from "lucide-react"
import { RedeemCardList } from "./components/redeem-card-list"
import { CreateRedeemCardDialog } from "./components/create-redeem-card-dialog"
import { RedeemCardStatsCard } from "./components/redeem-card-stats-card"
import { RedeemCardFilters, type RedeemCardFilters as Filters } from "./components/redeem-card-filters"
import { CleanupExpiredDialog } from "./components/cleanup-expired-dialog"

export default function RedeemCardsPage() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [cleanupDialogOpen, setCleanupDialogOpen] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [filters, setFilters] = useState<Filters>({})

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  const handleClearFilters = () => {
    setFilters({})
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">兑换卡管理</h1>
          <p className="text-muted-foreground">
            管理系统兑换卡，包括生成、查看和统计
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCleanupDialogOpen(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            清理过期
          </Button>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            生成兑换卡
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <RedeemCardStatsCard refreshTrigger={refreshTrigger} />

      {/* 筛选条件 */}
      <Card>
        <CardHeader>
          <CardTitle>筛选条件</CardTitle>
          <CardDescription>
            根据不同条件筛选兑换卡
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RedeemCardFilters
            filters={filters}
            onFiltersChange={setFilters}
            onClearFilters={handleClearFilters}
          />
        </CardContent>
      </Card>

      {/* 兑换卡列表 */}
      <Card>
        <CardHeader>
          <CardTitle>兑换卡列表</CardTitle>
          <CardDescription>
            查看和管理所有兑换卡
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RedeemCardList
            refreshTrigger={refreshTrigger}
            onRefresh={handleRefresh}
            filters={filters}
          />
        </CardContent>
      </Card>

      {/* 对话框 */}
      <CreateRedeemCardDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={handleRefresh}
      />

      <CleanupExpiredDialog
        open={cleanupDialogOpen}
        onOpenChange={setCleanupDialogOpen}
        onSuccess={handleRefresh}
      />
    </div>
  )
}