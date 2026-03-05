"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

import type { TelegramBot, TelegramUser, ChatRecord } from "@/api/types"

function formatTs(isoString: string | null | undefined) {
  if (!isoString) return "-"
  try {
    return format(new Date(isoString), "yyyy-MM-dd HH:mm:ss")
  } catch {
    return "-"
  }
}

interface ViewChatRecordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: ChatRecord
  bots: TelegramBot[]
  users: TelegramUser[]
}

export function ViewChatRecordDialog({
  open,
  onOpenChange,
  data,
  bots,
  users,
}: ViewChatRecordDialogProps) {
  const getUserName = (userId: number) => {
    const user = users.find(u => u.id === userId)
    if (!user) return `用户 ${userId}`
    if (user.first_name) {
      return `${user.first_name}${user.last_name ? ` ${user.last_name}` : ""}`
    }
    return user.username ? `@${user.username}` : `用户 ${userId}`
  }

  const getBotName = (botId: number) => {
    const bot = bots.find(b => b.id === botId)
    return bot?.name || `Bot ${botId}`
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>聊天记录详情</DialogTitle>
          <DialogDescription>
            查看聊天记录的详细信息
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">用户</h4>
              <p className="text-sm">{getUserName(data.user_id)}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">Bot</h4>
              <p className="text-sm">{getBotName(data.bot_id)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">消息方向</h4>
              <Badge variant={data.is_from_user ? "default" : "secondary"}>
                {data.is_from_user ? "用户发送" : "Bot发送"}
              </Badge>
            </div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">消息类型</h4>
              <Badge variant="outline">{data.message_type}</Badge>
            </div>
          </div>

          {data.message_id && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">消息ID</h4>
              <p className="text-sm font-mono">{data.message_id}</p>
            </div>
          )}

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">消息内容</h4>
            <div className="p-3 bg-muted rounded-md">
              <p className="text-sm whitespace-pre-wrap break-words">
                {data.content}
              </p>
            </div>
          </div>

          <div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">创建时间</h4>
              <p className="text-sm font-mono">{formatTs(data.created_at)}</p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">记录ID</h4>
            <p className="text-sm font-mono">#{data.id}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}