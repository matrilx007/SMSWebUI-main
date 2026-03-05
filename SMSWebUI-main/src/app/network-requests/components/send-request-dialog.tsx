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
import type { NetworkRequest } from "@/api/types"

interface SendRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: NetworkRequest | null
  onSuccess: () => void
}

export function SendRequestDialog({
  open,
  onOpenChange,
  data,
  onSuccess,
}: SendRequestDialogProps) {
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

    if (!data) return

    try {
      setLoading(true)
      const result = await networkRequestsApi.send(data.id, {
        placeholder_text: placeholderText,
      })

      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error(result.result.error || "发送失败")
      }

      onSuccess()
      onOpenChange(false)
    } catch (err: unknown) {
      const errorMessage = err && typeof err === 'object' && 'message' in err
        ? (err as { message: string }).message
        : "发送失败"
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>发送网络请求</DialogTitle>
          <DialogDescription>
            发送请求: {data.name}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="placeholder-text">手机号</Label>
              <Input
                id="placeholder-text"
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
              {loading ? "发送中..." : "发送"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}