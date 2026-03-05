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
import type { CreateTelegramUserRequest } from "@/api/types"

interface CreateTelegramUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function CreateTelegramUserDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateTelegramUserDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [formData, setFormData] = React.useState<CreateTelegramUserRequest>({
    telegram_id: 0,
    username: "",
    first_name: "",
    last_name: "",
    language_code: "zh-cn",
    is_bot: false,
    is_active: true,
    quota: 0,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.telegram_id || formData.telegram_id <= 0) {
      toast.error("请输入有效的Telegram ID")
      return
    }

    try {
      setLoading(true)
      await usersApi.create(formData)
      toast.success("创建成功")
      onSuccess()
      onOpenChange(false)
      // 重置表单
      setFormData({
        telegram_id: 0,
        username: "",
        first_name: "",
        last_name: "",
        language_code: "zh-cn",
        is_bot: false,
        is_active: true,
        quota: 0,
      })
    } catch (err: any) {
      toast.error(err?.message || "创建失败")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>添加用户</DialogTitle>
          <DialogDescription>
            添加一个新的Telegram用户
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="telegram_id">Telegram ID *</Label>
              <Input
                id="telegram_id"
                type="number"
                placeholder="输入Telegram用户ID"
                value={formData.telegram_id || ""}
                onChange={(e) => setFormData(prev => ({ ...prev, telegram_id: Number(e.target.value) }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="username">用户名</Label>
              <Input
                id="username"
                placeholder="输入用户名 (不含@符号)"
                value={formData.username}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="first_name">名字</Label>
                <Input
                  id="first_name"
                  placeholder="输入名字"
                  value={formData.first_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="last_name">姓氏</Label>
                <Input
                  id="last_name"
                  placeholder="输入姓氏"
                  value={formData.last_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="language_code">语言</Label>
              <Select
                value={formData.language_code}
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
              <Label htmlFor="quota">用户额度</Label>
              <Input
                id="quota"
                type="number"
                min="0"
                placeholder="输入用户额度"
                value={formData.quota || ""}
                onChange={(e) => setFormData(prev => ({ ...prev, quota: Number(e.target.value) }))}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_bot"
                checked={formData.is_bot}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_bot: checked }))}
              />
              <Label htmlFor="is_bot">这是一个Bot账号</Label>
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