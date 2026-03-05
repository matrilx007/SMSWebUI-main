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
import { PlaySquare, CheckCircle, XCircle } from "lucide-react"
import { toast } from "sonner"

import { scriptsApi } from "@/api"

interface ExecuteAllScriptsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function ExecuteAllScriptsDialog({
  open,
  onOpenChange,
  onSuccess,
}: ExecuteAllScriptsDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [txtParameter, setTxtParameter] = React.useState("")
  const [results, setResults] = React.useState<{
    success: boolean
    message: string
    successCount: number
    failureCount: number
    totalCount: number
  } | null>(null)

  const handleExecuteAll = async () => {
    try {
      setLoading(true)
      setResults(null)

      const response = await scriptsApi.executeAllScripts({
        txt: txtParameter || undefined
      })

      if (response.success) {
        const successCount = response.results.filter(r => r.execution.success).length
        const failureCount = response.results.filter(r => !r.execution.success).length
        const totalCount = response.results.length

        setResults({
          success: true,
          message: response.message,
          successCount,
          failureCount,
          totalCount,
        })

        toast.success("批量执行完成")
        onSuccess()
      } else {
        setResults({
          success: false,
          message: response.message,
          successCount: 0,
          failureCount: 0,
          totalCount: 0,
        })
        toast.error("批量执行失败")
      }
    } catch (err: any) {
      setResults({
        success: false,
        message: err?.message || "批量执行失败",
        successCount: 0,
        failureCount: 0,
        totalCount: 0,
      })
      toast.error(err?.message || "批量执行失败")
    } finally {
      setLoading(false)
    }
  }

  // 重置对话框状态
  React.useEffect(() => {
    if (open) {
      setTxtParameter("")
      setResults(null)
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PlaySquare className="h-5 w-5" />
            批量执行所有脚本
          </DialogTitle>
          <DialogDescription>
            执行所有启用且可用的脚本
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* txt 参数输入 */}
          <div className="space-y-2">
            <Label htmlFor="txt-parameter-all">手机号</Label>
            <Input
              id="txt-parameter-all"
              placeholder="输入测试手机号"
              value={txtParameter}
              onChange={(e) => setTxtParameter(e.target.value)}
              disabled={loading}
            />
            <div className="text-xs text-muted-foreground">
              此操作将调用所有脚本
            </div>
          </div>

          {/* 执行结果 */}
          {results && (
            <div className="p-4 bg-input/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                {results.success ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium text-green-700">批量执行完成</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm font-medium text-red-700">批量执行失败</span>
                  </>
                )}
              </div>
              <div className="text-sm space-y-1">
                <p>{results.message}</p>
                {results.success && (
                  <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
                    <div className="text-center p-2 bg-input/30 rounded">
                      <div className="font-medium">总数</div>
                      <div className="text-lg">{results.totalCount}</div>
                    </div>
                    <div className="text-center p-2 bg-input/30 rounded">
                      <div className="font-medium">成功</div>
                      <div className="text-lg text-green-600">{results.successCount}</div>
                    </div>
                    <div className="text-center p-2 bg-input/30 rounded">
                      <div className="font-medium">失败</div>
                      <div className="text-lg text-red-600">{results.failureCount}</div>
                    </div>
                  </div>
                )}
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
            onClick={handleExecuteAll}
            disabled={loading}
          >
            {loading ? (
              "执行中..."
            ) : (
              <>
                <PlaySquare className="mr-2 h-4 w-4" />
                执行所有脚本
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}