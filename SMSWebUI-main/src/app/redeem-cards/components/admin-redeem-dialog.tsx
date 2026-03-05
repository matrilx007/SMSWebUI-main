"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Users, Gift } from "lucide-react"
import { toast } from "sonner"

import { redeemCardsApi } from "@/api"
import type { RedeemCard, AdminRedeemRequest } from "@/api/types"

interface AdminRedeemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: RedeemCard
  onSuccess: () => void
}

export function AdminRedeemDialog({
  open,
  onOpenChange,
  data,
  onSuccess,
}: AdminRedeemDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [userId, setUserId] = React.useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!userId || !userId.trim()) {
      toast.error("请输入用户ID")
      return
    }

    const userIdNum = parseInt(userId.trim())
    if (isNaN(userIdNum) || userIdNum <= 0) {
      toast.error("请输入有效的用户ID")
      return
    }

    try {
      setLoading(true)

      const request: AdminRedeemRequest = {
        card_code: data.card_code || data.card_code_masked || "",
        user_id: userIdNum,
      }

      // 如果只有脱敏卡密，需要先获取完整卡密
      if (!data.card_code && data.card_code_masked) {
        const detailResponse = await redeemCardsApi.getCardDetail(data.id)
        request.card_code = detailResponse.card.card_code || ""
      }

      const response = await redeemCardsApi.adminRedeem(request)
      toast.success(response.message)
      onSuccess()
    } catch (err: any) {
      toast.error(err?.message || "兑换失败")
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    onOpenChange(false)
    setUserId("")
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            管理员代理兑换
          </DialogTitle>
          <DialogDescription>
            代替指定用户兑换此兑换卡的额度
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {/* 卡密信息 */}
            <Card className="bg-muted/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                    <Gift className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">
                      兑换卡 #{data.id}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      额度: {data.quota_amount.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono mt-1">
                      {data.card_code_masked || data.card_code || ""}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-2">
              <Label htmlFor="user_id">目标用户ID *</Label>
              <Input
                id="user_id"
                type="number"
                placeholder="输入要兑换给的用户ID"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                min="1"
              />
              <p className="text-xs text-muted-foreground">
                请输入用户在系统中的数字ID（非Telegram ID）
              </p>
            </div>

            {/* 操作提示 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="text-sm font-medium text-foreground mb-1">
                操作说明
              </div>
              <div className="text-xs text-muted-foreground">
                • 此操作将代替指定用户兑换此兑换卡<br />
                • 兑换成功后，用户的额度将增加 {data.quota_amount.toLocaleString()}<br />
                • 兑换后的卡密将无法再次使用
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "兑换中..." : "确认兑换"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}