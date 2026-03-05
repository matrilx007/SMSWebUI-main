"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Copy, Eye, EyeOff } from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

import { redeemCardsApi } from "@/api"
import type { RedeemCard } from "@/api/types"

interface ViewRedeemCardDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: RedeemCard
}

function formatTs(isoString: string | null | undefined) {
  if (!isoString) return "-"
  try {
    return format(new Date(isoString), "yyyy-MM-dd HH:mm:ss")
  } catch {
    return "-"
  }
}

function isExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date()
}

export function ViewRedeemCardDialog({
  open,
  onOpenChange,
  data,
}: ViewRedeemCardDialogProps) {
  const [fullCard, setFullCard] = React.useState<RedeemCard | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [showFullCode, setShowFullCode] = React.useState(false)

  React.useEffect(() => {
    if (open && data) {
      if (data.card_code) {
        // 如果已经有完整卡密，直接使用
        setFullCard(data)
      } else {
        // 否则获取完整详情
        loadFullCard()
      }
    }
  }, [open, data])

  const loadFullCard = async () => {
    try {
      setLoading(true)
      const response = await redeemCardsApi.getCardDetail(data.id)
      setFullCard(response.card)
    } catch (err) {
      console.error("获取卡密详情失败:", err)
      setFullCard(data) // 使用原始数据作为备选
    } finally {
      setLoading(false)
    }
  }

  const copyCardCode = async () => {
    if (fullCard?.card_code) {
      try {
        await navigator.clipboard.writeText(fullCard.card_code)
        toast.success("卡密已复制到剪贴板")
      } catch (err) {
        toast.error("复制失败")
      }
    }
  }

  const card = fullCard || data
  const expired = isExpired(card.expires_at)
  const cardCode = card.card_code || card.card_code_masked || ""

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            兑换卡详情
            {card.is_used ? (
              <Badge variant="outline">
                已使用
              </Badge>
            ) : expired ? (
              <Badge variant="destructive">已过期</Badge>
            ) : (
              <Badge variant="default">有效</Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            查看兑换卡的详细信息
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6">
          <div className="grid gap-4">
            <div className="text-sm font-medium text-muted-foreground">基本信息</div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium">卡密ID</div>
                <div className="text-muted-foreground">{card.id}</div>
              </div>
              <div>
                <div className="font-medium">额度</div>
                <div className="text-muted-foreground font-mono">
                  {card.quota_amount.toLocaleString()}
                </div>
              </div>
            </div>

            {/* 卡密信息 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="font-medium text-sm">卡密</div>
                <div className="flex items-center gap-2">
                  {card.card_code && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowFullCode(!showFullCode)}
                        className="h-7 px-2"
                      >
                        {showFullCode ? (
                          <>
                            <EyeOff className="mr-1 h-3 w-3" />
                            隐藏
                          </>
                        ) : (
                          <>
                            <Eye className="mr-1 h-3 w-3" />
                            显示
                          </>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={copyCardCode}
                        className="h-7 px-2"
                      >
                        <Copy className="mr-1 h-3 w-3" />
                        复制
                      </Button>
                    </>
                  )}
                </div>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <code className="text-sm font-mono break-all">
                  {loading
                    ? "加载中..."
                    : showFullCode && card.card_code
                    ? card.card_code
                    : cardCode
                  }
                </code>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 text-sm">
              <div>
                <div className="font-medium">过期时间</div>
                <div className={`text-muted-foreground ${expired && !card.is_used ? "text-destructive font-medium" : ""}`}>
                  {formatTs(card.expires_at)}
                  {expired && !card.is_used && " (已过期)"}
                </div>
              </div>
            </div>
          </div>

          {/* 使用信息 */}
          <div className="grid gap-4">
            <div className="text-sm font-medium text-muted-foreground">使用信息</div>
            <div className="grid grid-cols-1 gap-4 text-sm">
              {card.is_used ? (
                <>
                  <div>
                    <div className="font-medium">使用者用户ID</div>
                    <div className="text-muted-foreground">
                      {card.used_by_user_id || "-"}
                    </div>
                  </div>
                  <div>
                    <div className="font-medium">使用时间</div>
                    <div className="text-muted-foreground">
                      {formatTs(card.used_at)}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-muted-foreground">此卡密尚未使用</div>
              )}
            </div>
          </div>

          {/* 创建信息 */}
          <div className="grid gap-4">
            <div className="text-sm font-medium text-muted-foreground">创建信息</div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium">创建时间</div>
                <div className="text-muted-foreground">
                  {formatTs(card.created_at)}
                </div>
              </div>
              <div>
                <div className="font-medium">更新时间</div>
                <div className="text-muted-foreground">
                  {formatTs(card.updated_at)}
                </div>
              </div>
            </div>
          </div>

          {/* 安全提示 */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="text-sm font-medium text-foreground mb-1">
              安全提示
            </div>
            <div className="text-xs text-muted-foreground">
              请妥善保管卡密信息，避免泄露给无关人员
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}