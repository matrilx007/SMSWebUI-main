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
import type { TelegramBot, UpdateTelegramBotRequest } from "@/api/types"

interface EditTelegramBotDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: TelegramBot
  onSuccess: () => void
}

export function EditTelegramBotDialog({
  open,
  onOpenChange,
  data,
  onSuccess,
}: EditTelegramBotDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [formData, setFormData] = React.useState<UpdateTelegramBotRequest>({
    name: data.name,
    token: data.token,
    username: data.username,
    description: data.description,
    is_active: data.is_active,
  })

  // 当data改变时更新表单数据
  React.useEffect(() => {
    if (data) {
      setFormData({
        name: data.name,
        token: data.token,
        username: data.username,
        description: data.description,
        is_active: data.is_active,
      })
    }
  }, [data])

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
      await botsApi.update(data.id, formData)
      toast.success("更新成功")
      onSuccess()
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.message || "更新失败")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>编辑Telegram Bot</DialogTitle>
          <DialogDescription>
            修改Telegram Bot配置信息
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Bot名称 *</Label>
              <Input
                id="edit-name"
                placeholder="输入Bot名称"
                value={formData.name || ""}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-token">Bot Token *</Label>
              <Input
                id="edit-token"
                type="password"
                placeholder="输入Bot Token"
                value={formData.token || ""}
                onChange={(e) => setFormData(prev => ({ ...prev, token: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-username">Bot用户名</Label>
              <Input
                id="edit-username"
                placeholder="输入Bot用户名"
                value={formData.username || ""}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-description">描述</Label>
              <Textarea
                id="edit-description"
                placeholder="输入Bot描述信息"
                value={formData.description || ""}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="edit-is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
              />
              <Label htmlFor="edit-is_active">激活状态</Label>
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
              {loading ? "保存中..." : "保存"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}