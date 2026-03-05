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
import { AlertTriangle, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { redeemCardsApi } from "@/api"

interface CleanupExpiredDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function CleanupExpiredDialog({
  open,
  onOpenChange,
  onSuccess,
}: CleanupExpiredDialogProps) {
  const [loading, setLoading] = React.useState(false)

  const handleConfirm = async () => {
    try {
      setLoading(true)
      const response = await redeemCardsApi.cleanupExpired()
      toast.success(response.message)
      onSuccess()
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.message || "清理失败")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-muted-foreground" />
            清理过期卡密
          </DialogTitle>
          <DialogDescription>
            删除所有过期且未使用的兑换卡
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {/* 警告信息 */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-sm font-medium text-foreground mb-2">
                  危险操作警告
                </div>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>• 此操作将<strong>永久删除</strong>所有过期且未使用的兑换卡</p>
                  <p>• 删除的卡密将无法恢复</p>
                  <p>• 已使用的卡密不会被删除（仅作记录保留）</p>
                  <p>• 未过期的卡密不会被影响</p>
                </div>
              </div>
            </div>
          </div>

          {/* 操作说明 */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="text-sm font-medium text-foreground mb-1">
              清理范围
            </div>
            <div className="text-sm text-muted-foreground">
              只会删除同时满足以下条件的兑换卡：<br />
              ✓ 已过期（过期时间早于当前时间）<br />
              ✓ 未使用（is_used = false）
            </div>
          </div>

          <div className="text-sm text-muted-foreground">
            建议在系统维护时进行此操作，以清理无效的兑换卡数据。
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            取消
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? "清理中..." : "确认清理"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}