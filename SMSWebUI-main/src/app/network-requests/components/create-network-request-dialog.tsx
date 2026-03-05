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
import { toast } from "sonner"

import { networkRequestsApi } from "@/api"
import type { CreateNetworkRequestRequest } from "@/api/types"

interface CreateNetworkRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function CreateNetworkRequestDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateNetworkRequestDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [formData, setFormData] = React.useState<CreateNetworkRequestRequest>({
    name: "",
    raw_data: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name?.trim()) {
      toast.error("请输入请求名称")
      return
    }

    if (!formData.raw_data?.trim()) {
      toast.error("请输入请求数据")
      return
    }

    try {
      setLoading(true)
      await networkRequestsApi.create(formData)
      toast.success("创建成功")
      onSuccess()
      onOpenChange(false)
      // 重置表单
      setFormData({
        name: "",
        raw_data: "",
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
          <DialogTitle>创建网络请求</DialogTitle>
          <DialogDescription>
            创建一个新的网络请求记录
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">请求名称 *</Label>
              <Input
                id="name"
                placeholder="输入请求名称"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="raw_data">请求数据 *</Label>
              <Textarea
                id="raw_data"
                placeholder="输入HTTP原始请求数据，例如：&#10;GET /api/test HTTP/1.1&#10;Host: example.com&#10;User-Agent: Mozilla/5.0&#10;&#10;"
                value={formData.raw_data}
                onChange={(e) => setFormData(prev => ({ ...prev, raw_data: e.target.value }))}
                rows={8}
                className="font-mono text-sm"
              />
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