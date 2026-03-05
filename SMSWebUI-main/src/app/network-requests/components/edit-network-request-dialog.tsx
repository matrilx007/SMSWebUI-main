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
import type { NetworkRequest, UpdateNetworkRequestRequest } from "@/api/types"

interface EditNetworkRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: NetworkRequest
  onSuccess: () => void
}

export function EditNetworkRequestDialog({
  open,
  onOpenChange,
  data,
  onSuccess,
}: EditNetworkRequestDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [formData, setFormData] = React.useState<UpdateNetworkRequestRequest>({
    name: data.name,
    raw_data: data.raw_data,
  })

  // 当data改变时更新表单数据
  React.useEffect(() => {
    if (data) {
      setFormData({
        name: data.name,
        raw_data: data.raw_data,
      })
    }
  }, [data])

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
      await networkRequestsApi.update(data.id, formData)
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
          <DialogTitle>编辑网络请求</DialogTitle>
          <DialogDescription>
            编辑网络请求记录信息
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">请求名称 *</Label>
              <Input
                id="edit-name"
                placeholder="输入请求名称"
                value={formData.name || ""}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-raw_data">请求数据 *</Label>
              <Textarea
                id="edit-raw_data"
                placeholder="输入HTTP原始请求数据"
                value={formData.raw_data || ""}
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
              {loading ? "保存中..." : "保存"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}