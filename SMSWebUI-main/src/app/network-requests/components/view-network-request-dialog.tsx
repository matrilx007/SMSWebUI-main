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

import type { NetworkRequest } from "@/api/types"

interface ViewNetworkRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: NetworkRequest
}

function formatTs(isoString: string | null | undefined) {
  if (!isoString) return "-"
  try {
    return format(new Date(isoString), "yyyy-MM-dd HH:mm:ss")
  } catch {
    return "-"
  }
}

export function ViewNetworkRequestDialog({
  open,
  onOpenChange,
  data,
}: ViewNetworkRequestDialogProps) {
  const handleCopy = () => {
    navigator.clipboard?.writeText(data.raw_data)
    toast.success("已复制到剪贴板")
  }

  const handleCopyResponse = () => {
    if (data.last_response) {
      navigator.clipboard?.writeText(data.last_response)
      toast.success("已复制响应数据到剪贴板")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            网络请求详情
            <Badge variant={data.is_alive ? "default" : "outline"}>
              {data.is_alive ? "存活" : "失效"}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            查看网络请求的详细信息
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6">
          <div className="grid gap-2">
            <div className="text-sm font-medium text-muted-foreground">基本信息</div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium">ID</div>
                <div className="text-muted-foreground">{data.id}</div>
              </div>
              <div>
                <div className="font-medium">请求名称</div>
                <div className="text-muted-foreground">{data.name}</div>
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

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-muted-foreground">请求数据</div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="cursor-pointer"
              >
                <Copy className="mr-2 size-4" />
                复制
              </Button>
            </div>
            <div className="border rounded-lg p-4 bg-muted/30">
              <pre className="text-sm font-mono whitespace-pre-wrap break-words">
                {data.raw_data}
              </pre>
            </div>
          </div>

          {data.last_response && (
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-muted-foreground">最后响应数据</div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyResponse}
                  className="cursor-pointer"
                >
                  <Copy className="mr-2 size-4" />
                  复制响应
                </Button>
              </div>
              <div className="border rounded-lg p-4 bg-muted/30">
                <pre className="text-sm font-mono whitespace-pre-wrap break-words">
                  {data.last_response}
                </pre>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}