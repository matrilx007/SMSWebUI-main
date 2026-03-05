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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Gift, Clock, Hash } from "lucide-react"
import { toast } from "sonner"

import { redeemCardsApi } from "@/api"
import type { CreateRedeemCardsRequest, RedeemCard } from "@/api/types"

interface CreateRedeemCardDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function CreateRedeemCardDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateRedeemCardDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [showResult, setShowResult] = React.useState(false)
  const [createdCards, setCreatedCards] = React.useState<RedeemCard[]>([])
  const [formData, setFormData] = React.useState<CreateRedeemCardsRequest>({
    quota_amount: 100,
    expires_in_days: 30,
    count: 1,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.quota_amount || formData.quota_amount <= 0) {
      toast.error("请输入有效的额度")
      return
    }

    if (!formData.expires_in_days || formData.expires_in_days <= 0) {
      toast.error("请输入有效的有效期天数")
      return
    }

    if (!formData.count || formData.count <= 0 || formData.count > 100) {
      toast.error("生成数量必须在1-100之间")
      return
    }

    try {
      setLoading(true)
      const response = await redeemCardsApi.createCards(formData)
      toast.success(response.message)
      setCreatedCards(response.cards)
      setShowResult(true)
      onSuccess()
    } catch (err: any) {
      toast.error(err?.message || "生成失败")
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    onOpenChange(false)
    setShowResult(false)
    setCreatedCards([])
    // 重置表单
    setFormData({
      quota_amount: 100,
      expires_in_days: 30,
      count: 1,
    })
  }

  const copyAllCodes = async () => {
    const codes = createdCards.map(card => card.card_code).join('\n')
    try {
      await navigator.clipboard.writeText(codes)
      toast.success("所有卡密已复制到剪贴板")
    } catch (err) {
      toast.error("复制失败")
    }
  }

  const copyCard = async (cardCode: string) => {
    try {
      await navigator.clipboard.writeText(cardCode)
      toast.success("卡密已复制到剪贴板")
    } catch (err) {
      toast.error("复制失败")
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {showResult ? "生成结果" : "生成兑换卡"}
          </DialogTitle>
          <DialogDescription>
            {showResult
              ? "兑换卡生成成功，请妥善保管卡密"
              : "批量生成兑换卡，请设置额度、有效期和生成数量"
            }
          </DialogDescription>
        </DialogHeader>

        {!showResult ? (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="quota_amount">额度 *</Label>
                <Input
                  id="quota_amount"
                  type="number"
                  min="1"
                  placeholder="输入每张卡的额度"
                  value={formData.quota_amount || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, quota_amount: Number(e.target.value) }))}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="expires_in_days">有效期（天） *</Label>
                <Input
                  id="expires_in_days"
                  type="number"
                  min="1"
                  placeholder="输入有效期天数"
                  value={formData.expires_in_days || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, expires_in_days: Number(e.target.value) }))}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="count">生成数量</Label>
                <Input
                  id="count"
                  type="number"
                  min="1"
                  max="100"
                  placeholder="输入生成数量（1-100）"
                  value={formData.count || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, count: Number(e.target.value) }))}
                />
              </div>

              {/* 预览信息 */}
              <Card className="bg-muted/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">预览信息</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Gift className="h-4 w-4 text-muted-foreground" />
                    <span>每张额度：{formData.quota_amount?.toLocaleString() || 0}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>有效期：{formData.expires_in_days || 0} 天</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    <span>生成数量：{formData.count || 0} 张</span>
                  </div>
                  <div className="pt-1 border-t">
                    <div className="font-medium text-sm">
                      总额度：{((formData.quota_amount || 0) * (formData.count || 0)).toLocaleString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={loading}
              >
                取消
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "生成中..." : "生成兑换卡"}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                成功生成 {createdCards.length} 张兑换卡
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={copyAllCodes}
              >
                复制所有卡密
              </Button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {createdCards.map((card, index) => (
                <Card key={card.id} className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">#{index + 1}</span>
                        <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                          {card.card_code}
                        </code>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        额度: {card.quota_amount} | ID: {card.id}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyCard(card.card_code!)}
                    >
                      复制
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="text-sm font-medium text-foreground mb-1">
                安全提示
              </div>
              <div className="text-xs text-muted-foreground">
                • 请妥善保管完整卡密，避免泄露<br />
                • 每张卡密只能使用一次<br />
                • 过期后的卡密将无法兑换
              </div>
            </div>

            <DialogFooter>
              <Button onClick={handleClose}>
                完成
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}