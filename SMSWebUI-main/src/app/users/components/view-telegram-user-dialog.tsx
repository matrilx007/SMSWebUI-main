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

import type { TelegramUser } from "@/api/types"

interface ViewTelegramUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: TelegramUser
}

function formatTs(isoString: string | null | undefined) {
  if (!isoString) return "-"
  try {
    return format(new Date(isoString), "yyyy-MM-dd HH:mm:ss")
  } catch {
    return "-"
  }
}

export function ViewTelegramUserDialog({
  open,
  onOpenChange,
  data,
}: ViewTelegramUserDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            用户详情
            <Badge variant={data.is_active ? "default" : "secondary"}>
              {data.is_active ? "激活" : "禁用"}
            </Badge>
            {data.is_bot && (
              <Badge variant="destructive">Bot</Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            查看用户的详细信息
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
                <div className="font-medium">Telegram ID</div>
                <div className="text-muted-foreground font-mono">{data.telegram_id}</div>
              </div>
              <div>
                <div className="font-medium">用户名</div>
                <div className="text-muted-foreground">
                  {data.username ? `@${data.username}` : "-"}
                </div>
              </div>
              <div>
                <div className="font-medium">语言</div>
                <div className="text-muted-foreground">{data.language_code || "-"}</div>
              </div>
              <div>
                <div className="font-medium">名字</div>
                <div className="text-muted-foreground">
                  {data.first_name ?
                    `${data.first_name}${data.last_name ? ` ${data.last_name}` : ""}` :
                    "-"
                  }
                </div>
              </div>
              <div>
                <div className="font-medium">类型</div>
                <Badge variant={data.is_bot ? "destructive" : "default"} className="w-fit">
                  {data.is_bot ? "Bot" : "用户"}
                </Badge>
              </div>
              <div>
                <div className="font-medium">状态</div>
                <Badge variant={data.is_active ? "default" : "secondary"} className="w-fit">
                  {data.is_active ? "激活" : "禁用"}
                </Badge>
              </div>
              <div>
                <div className="font-medium">用户额度</div>
                <div className="text-muted-foreground font-mono">
                  {data.quota.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="text-sm font-medium text-muted-foreground">时间信息</div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium">创建时间</div>
                <div className="text-muted-foreground tabular-nums">{formatTs(data.created_at)}</div>
              </div>
              <div>
                <div className="font-medium">更新时间</div>
                <div className="text-muted-foreground tabular-nums">{formatTs(data.updated_at)}</div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}