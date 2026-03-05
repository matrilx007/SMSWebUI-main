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
import { Badge } from "@/components/ui/badge"
import { Play, AlertTriangle, CheckCircle, XCircle } from "lucide-react"
import { toast } from "sonner"

import { scriptsApi } from "@/api"
import type { Script } from "@/api/types"

interface ExecuteScriptDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  script: Script
  onSuccess: () => void
}

export function ExecuteScriptDialog({
  open,
  onOpenChange,
  script,
  onSuccess,
}: ExecuteScriptDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [txtParameter, setTxtParameter] = React.useState("")
  const [result, setResult] = React.useState<{
    success: boolean
    output?: string
    error?: string
  } | null>(null)

  const handleExecute = async () => {
    try {
      setLoading(true)
      setResult(null)

      const response = await scriptsApi.executeScript(script.id, {
        txt: txtParameter || undefined
      })

      if (response.success) {
        setResult({
          success: true,
          output: response.output || "执行完成，无输出",
        })
        toast.success("脚本执行成功")
        onSuccess()
      } else {
        setResult({
          success: false,
          error: response.message || "执行失败",
        })
        toast.error("脚本执行失败")
      }
    } catch (err: any) {
      setResult({
        success: false,
        error: err?.message || "执行失败",
      })
      toast.error(err?.message || "执行失败")
    } finally {
      setLoading(false)
    }
  }

  // 重置对话框状态
  React.useEffect(() => {
    if (open) {
      setTxtParameter("")
      setResult(null)
    }
  }, [open])

  const canExecute = script.enabled

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Play className="h-5 w-5" />
            执行脚本
          </DialogTitle>
          <DialogDescription>
            执行脚本 "{script.name}"
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* 脚本信息 */}
          <div className="p-4 bg-input/30 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium">{script.name}</span>
              <div className="flex gap-2">
                <Badge variant={script.enabled ? "default" : "secondary"}>
                  {script.enabled ? "启用" : "禁用"}
                </Badge>
                <Badge variant={script.is_available ? "default" : "destructive"}>
                  {script.is_available ? "可用" : "不可用"}
                </Badge>
              </div>
            </div>
            {!canExecute && (
              <div className="flex items-center gap-2 text-amber-600">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm">脚本已禁用</span>
              </div>
            )}
          </div>

          {/* txt 参数输入 */}
          <div className="space-y-2">
            <Label htmlFor="txt-parameter">手机号</Label>
            <Input
              id="txt-parameter"
              placeholder="输入测试手机号"
              value={txtParameter}
              onChange={(e) => setTxtParameter(e.target.value)}
              disabled={loading}
            />
            <div className="text-xs text-muted-foreground">
              此参数将调用单次脚本
            </div>
          </div>

          {/* 脚本内容预览 */}
          <div>
            <label className="text-sm font-medium text-gray-500">脚本内容</label>
            <div className="mt-1 p-3 bg-input/30 rounded-md border max-h-32 overflow-y-auto">
              <pre className="text-sm whitespace-pre-wrap font-mono">
                {script.content}
              </pre>
            </div>
          </div>

          {/* 执行结果 */}
          {result && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                {result.success ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium text-green-700">执行成功</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm font-medium text-red-700">执行失败</span>
                  </>
                )}
              </div>
              <div className="p-3 bg-input/30 text-green-400 rounded-md border">
                <pre className="text-sm whitespace-pre-wrap font-mono">
                  {result.success ? result.output : result.error}
                </pre>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            关闭
          </Button>
          <Button
            onClick={handleExecute}
            disabled={loading || !canExecute}
          >
            {loading ? (
              "执行中..."
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                执行脚本
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}