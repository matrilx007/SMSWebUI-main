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
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"

import { usersApi } from "@/api"
import type { TelegramUser, UpdateTelegramUserRequest } from "@/api/types"

interface EditTelegramUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: TelegramUser
  onSuccess: () => void
}

export function EditTelegramUserDialog({
  open,
  onOpenChange,
  data,
  onSuccess,
}: EditTelegramUserDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [formData, setFormData] = React.useState<UpdateTelegramUserRequest>({
    username: data.username,
    first_name: data.first_name,
    last_name: data.last_name,
    language_code: data.language_code,
    is_bot: data.is_bot,
    is_active: data.is_active,
    quota: data.quota,
  })

  React.useEffect(() => {
    if (data) {
      setFormData({
        username: data.username,
        first_name: data.first_name,
        last_name: data.last_name,
        language_code: data.language_code,
        is_bot: data.is_bot,
        is_active: data.is_active,
        quota: data.quota,
      })
    }
  }, [data])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      setLoading(true)
      await usersApi.update(data.id, formData)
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
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>编辑用户</DialogTitle>
          <DialogDescription>
            修改用户信息
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-telegram_id">Telegram ID</Label>
              <Input
                id="edit-telegram_id"
                value={data.telegram_id}
                disabled
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">Telegram ID无法修改</p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-username">用户名</Label>
              <Input
                id="edit-username"
                placeholder="输入用户名"
                value={formData.username || ""}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-first_name">名字</Label>
                <Input
                  id="edit-first_name"
                  placeholder="输入名字"
                  value={formData.first_name || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-last_name">姓氏</Label>
                <Input
                  id="edit-last_name"
                  placeholder="输入姓氏"
                  value={formData.last_name || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-language_code">语言</Label>
              <Select
                value={formData.language_code || "zh-cn"}
                onValueChange={(value) => setFormData(prev => ({ ...prev, language_code: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="zh-cn">中文 (简体)</SelectItem>
                  <SelectItem value="zh-tw">中文 (繁体)</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="ja">日本語</SelectItem>
                  <SelectItem value="ko">한국어</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-quota">用户额度</Label>
              <Input
                id="edit-quota"
                type="number"
                min="0"
                placeholder="输入用户额度"
                value={formData.quota || ""}
                onChange={(e) => setFormData(prev => ({ ...prev, quota: Number(e.target.value) }))}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="edit-is_bot"
                checked={formData.is_bot}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_bot: checked }))}
              />
              <Label htmlFor="edit-is_bot">这是一个Bot账号</Label>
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