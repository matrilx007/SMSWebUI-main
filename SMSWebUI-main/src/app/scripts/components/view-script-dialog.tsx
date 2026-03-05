"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

import type { Script } from "@/api/types"

interface ViewScriptDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  script: Script
}

function formatTs(isoString: string | null | undefined) {
  if (!isoString) return "-"
  try {
    return format(new Date(isoString), "yyyy-MM-dd HH:mm:ss")
  } catch {
    return "-"
  }
}

export function ViewScriptDialog({
  open,
  onOpenChange,
  script,
}: ViewScriptDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>脚本详情</DialogTitle>
          <DialogDescription>
            查看脚本的详细信息和内容。
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {/* 基本信息 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-500">脚本名称</label>
              <p className="mt-1 font-medium">{script.name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">脚本ID</label>
              <p className="mt-1">{script.id}</p>
            </div>
          </div>

          {/* 状态信息 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-500">启用状态</label>
              <div className="mt-1">
                <Badge variant={script.enabled ? "default" : "secondary"}>
                  {script.enabled ? "启用" : "禁用"}
                </Badge>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">可用状态</label>
              <div className="mt-1">
                <Badge variant={script.is_available ? "default" : "destructive"}>
                  {script.is_available ? "可用" : "不可用"}
                </Badge>
              </div>
            </div>
          </div>

          {/* 时间信息 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-500">创建时间</label>
              <p className="mt-1">{formatTs(script.created_at)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">更新时间</label>
              <p className="mt-1">{formatTs(script.updated_at)}</p>
            </div>
          </div>

          {/* 最后输出 */}
          <div>
            <label className="text-sm font-medium text-gray-500">最后输出</label>
            <div className="mt-1 p-3 bg-gray-50 rounded-md border">
              <pre className="text-sm whitespace-pre-wrap font-mono">
                {script.last_output || "无输出"}
              </pre>
            </div>
          </div>

          {/* 脚本内容 */}
          <div>
            <label className="text-sm font-medium text-gray-500">脚本内容</label>
            <div className="mt-1 p-3 bg-gray-50 rounded-md border">
              <pre className="text-sm whitespace-pre-wrap font-mono">
                {script.content}
              </pre>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>
            关闭
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}