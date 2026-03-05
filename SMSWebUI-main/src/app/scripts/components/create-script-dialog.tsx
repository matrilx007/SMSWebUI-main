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
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"

import { scriptsApi } from "@/api"
import type { CreateScriptRequest } from "@/api/types"

interface CreateScriptDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function CreateScriptDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateScriptDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [formData, setFormData] = React.useState<CreateScriptRequest>({
    name: "",
    content: "",
    is_available: true,
    enabled: true,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name?.trim()) {
      toast.error("请输入脚本名称")
      return
    }

    if (!formData.content?.trim()) {
      toast.error("请输入脚本内容")
      return
    }

    try {
      setLoading(true)
      await scriptsApi.createScript(formData)
      toast.success("脚本创建成功")
      onSuccess()
      onOpenChange(false)
      setFormData({
        name: "",
        content: "",
        is_available: true,
        enabled: true,
      })
    } catch (err: any) {
      toast.error(err?.message || "创建失败")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>新建脚本</DialogTitle>
          <DialogDescription>
            创建一个新的 Python 脚本。脚本将在安全的受限环境中执行。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">脚本名称 *</Label>
              <Input
                id="name"
                placeholder="输入脚本名称"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="enabled"
                    checked={formData.enabled}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, enabled: checked })
                    }
                  />
                  <Label htmlFor="enabled">启用</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_available"
                    checked={formData.is_available}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, is_available: checked })
                    }
                  />
                  <Label htmlFor="is_available">可用</Label>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">脚本内容 *</Label>
            <Textarea
              id="content"
              placeholder="输入 Python 脚本代码..."
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
              className="min-h-[300px] font-mono"
              required
            />
            <div className="text-xs text-muted-foreground">
              支持的模块: datetime, json, math, random, re, urllib, requests
            </div>
          </div>
        </form>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            取消
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "创建中..." : "创建"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}