"use client"

import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import type { ProxyPool } from "@/api/types"
import { format } from "date-fns"

interface ViewProxyPoolDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  proxyPool: ProxyPool | null
}

export function ViewProxyPoolDialog({ open, onOpenChange, proxyPool }: ViewProxyPoolDialogProps) {
  if (!proxyPool) return null

  const successRate = proxyPool.success_count + proxyPool.failure_count > 0
    ? ((proxyPool.success_count / (proxyPool.success_count + proxyPool.failure_count)) * 100).toFixed(1)
    : "N/A"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>代理池详情</DialogTitle>
          <DialogDescription>
            查看代理服务器配置信息
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          {/* 基本信息 */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">基本信息</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground">名称</label>
                <p className="font-medium">{proxyPool.name}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">类型</label>
                <div className="mt-1">
                  <Badge variant="outline">{proxyPool.proxy_type.toUpperCase()}</Badge>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground">主机地址</label>
                <p className="font-medium">{proxyPool.host}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">端口</label>
                <p className="font-medium">{proxyPool.port}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground">用户名</label>
                <p className="font-medium">{proxyPool.username || "未设置"}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">启用状态</label>
                <div className="mt-1">
                  <Badge variant={proxyPool.enabled ? "default" : "secondary"}>
                    {proxyPool.enabled ? "启用" : "禁用"}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="text-sm text-muted-foreground">存活状态</label>
                <div className="mt-1">
                  <Badge variant={proxyPool.is_active ? "default" : "destructive"}>
                    {proxyPool.is_active ? "存活" : "离线"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* 统计信息 */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">统计信息</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground">成功次数</label>
                <p className="font-medium">{proxyPool.success_count}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">失败次数</label>
                <p className="font-medium">{proxyPool.failure_count}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground">成功率</label>
                <p className="font-medium">{successRate}%</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">响应时间</label>
                <p className="font-medium">{proxyPool.response_time ? `${proxyPool.response_time}s` : "N/A"}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* 时间信息 */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">时间信息</h4>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="text-sm text-muted-foreground">最后使用时间</label>
                <p className="font-medium">
                  {proxyPool.last_used
                    ? format(new Date(proxyPool.last_used), "yyyy-MM-dd HH:mm:ss")
                    : "从未使用"
                  }
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">创建时间</label>
                <p className="font-medium">
                  {format(new Date(proxyPool.created_at), "yyyy-MM-dd HH:mm:ss")}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">更新时间</label>
                <p className="font-medium">
                  {format(new Date(proxyPool.updated_at), "yyyy-MM-dd HH:mm:ss")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}