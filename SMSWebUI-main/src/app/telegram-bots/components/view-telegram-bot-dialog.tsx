"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Copy } from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"

import type { TelegramBot } from "@/api/types"

interface ViewTelegramBotDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: TelegramBot
}

function formatTs(isoString: string | null | undefined) {
  if (!isoString) return "-"
  try {
    return format(new Date(isoString), "yyyy-MM-dd HH:mm:ss")
  } catch {
    return "-"
  }
}

export function ViewTelegramBotDialog({
  open,
  onOpenChange,
  data,
}: ViewTelegramBotDialogProps) {
  const handleCopyToken = () => {
    navigator.clipboard?.writeText(data.token)
    toast.success("已复制Token到剪贴板")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Telegram Bot 详情
            <Badge variant={data.is_active ? "default" : "secondary"}>
              {data.is_active ? "激活" : "禁用"}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            查看Telegram Bot的详细信息
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6">
          <div className="grid gap-4">
            <div className="text-sm font-medium text-muted-foreground">基本信息</div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium">ID</div>
                <div className="text-muted-foreground">{data.id}</div>
              </div>
              <div>
                <div className="font-medium">Bot名称</div>
                <div className="text-muted-foreground">{data.name}</div>
              </div>
              <div>
                <div className="font-medium">用户名</div>
                <div className="text-muted-foreground">
                  {data.username ? `@${data.username}` : "-"}
                </div>
              </div>
              <div>
                <div className="font-medium">状态</div>
                <Badge variant={data.is_active ? "default" : "secondary"} className="w-fit">
                  {data.is_active ? "激活" : "禁用"}
                </Badge>
              </div>
              <div>
                <div className="font-medium">创建时间</div>
                <div className="text-muted-foreground">{formatTs(data.created_at)}</div>
              </div>
              <div>
                <div className="font-medium">更新时间</div>
                <div className="text-muted-foreground">{formatTs(data.updated_at)}</div>
              </div>
            </div>
          </div>

          {data.description && (
            <div className="grid gap-2">
              <div className="text-sm font-medium text-muted-foreground">描述</div>
              <div className="border rounded-lg p-3 bg-muted/30 text-sm">
                {data.description}
              </div>
            </div>
          )}

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-muted-foreground">Bot Token</div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyToken}
                className="cursor-pointer"
              >
                <Copy className="mr-2 size-4" />
                复制
              </Button>
            </div>
            <div className="border rounded-lg p-3 bg-muted/30">
              <div className="font-mono text-sm break-all">
                {data.token}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              请妥善保管此Token，不要泄露给他人
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}