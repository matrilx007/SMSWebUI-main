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
import { toast } from "sonner"

import { networkRequestsApi } from "@/api"

interface SendAllRequestsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function SendAllRequestsDialog({
  open,
  onOpenChange,
  onSuccess,
}: SendAllRequestsDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [placeholderText, setPlaceholderText] = React.useState("")

  // 重置表单当对话框关闭时
  React.useEffect(() => {
    if (!open) {
      setPlaceholderText("")
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      setLoading(true)
      const result = await networkRequestsApi.sendAll({
        placeholder_text: placeholderText,
      })

      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error(result.message || "批量发送失败")
      }

      onSuccess()
      onOpenChange(false)
    } catch (err: unknown) {
      const errorMessage = err && typeof err === 'object' && 'message' in err
        ? (err as { message: string }).message
        : "批量发送失败"
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>发送所有网络请求</DialogTitle>
          <DialogDescription>
            发送数据库中的所有网络请求
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="placeholder-text-all">手机号</Label>
              <Input
                id="placeholder-text-all"
                placeholder="输入测试手机号"
                value={placeholderText}
                onChange={(e) => setPlaceholderText(e.target.value)}
              />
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
            <Button type="submit" disabled={loading}>
              {loading ? "发送中..." : "发送所有"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}