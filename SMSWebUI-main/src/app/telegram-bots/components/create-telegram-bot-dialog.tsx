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

import { botsApi } from "@/api"
import type { CreateTelegramBotRequest } from "@/api/types"

interface CreateTelegramBotDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function CreateTelegramBotDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateTelegramBotDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [formData, setFormData] = React.useState<CreateTelegramBotRequest>({
    name: "",
    token: "",
    username: "",
    description: "",
    is_active: true,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name?.trim()) {
      toast.error("请输入Bot名称")
      return
    }

    if (!formData.token?.trim()) {
      toast.error("请输入Bot Token")
      return
    }

    try {
      setLoading(true)
      await botsApi.create(formData)
      toast.success("创建成功")
      onSuccess()
      onOpenChange(false)
      // 重置表单
      setFormData({
        name: "",
        token: "",
        username: "",
        description: "",
        is_active: true,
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
          <DialogTitle>创建Telegram Bot</DialogTitle>
          <DialogDescription>
            添加一个新的Telegram Bot配置
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Bot名称 *</Label>
              <Input
                id="name"
                placeholder="输入Bot名称"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="token">Bot Token *</Label>
              <Input
                id="token"
                type="password"
                placeholder="输入Bot Token (例如: 123456789:ABCdefGHIjklMNOpqrsTUVwxyz)"
                value={formData.token}
                onChange={(e) => setFormData(prev => ({ ...prev, token: e.target.value }))}
              />
              <p className="text-sm text-muted-foreground">
                从 @BotFather 获取的Bot Token
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="username">Bot用户名</Label>
              <Input
                id="username"
                placeholder="输入Bot用户名 (例如: my_bot)"
                value={formData.username}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">描述</Label>
              <Textarea
                id="description"
                placeholder="输入Bot描述信息"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
              />
              <Label htmlFor="is_active">激活状态</Label>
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
              {loading ? "创建中..." : "创建"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}