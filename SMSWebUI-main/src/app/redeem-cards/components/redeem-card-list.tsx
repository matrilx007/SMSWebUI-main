"use client"

import * as React from "react"
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table"
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Ellipsis,
  Eye,
  Trash2,
  Gift,
  Users,
  Copy,
} from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

import { redeemCardsApi } from "@/api"
import type { RedeemCard, GetRedeemCardsParams } from "@/api/types"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import { ViewRedeemCardDialog } from "./view-redeem-card-dialog"
import { AdminRedeemDialog } from "./admin-redeem-dialog"

export interface RedeemCardFilters {
  is_used?: boolean
  is_expired?: boolean
}

interface RedeemCardListProps {
  refreshTrigger: number
  onRefresh: () => void
  filters: RedeemCardFilters
}

function formatTs(isoString: string | null | undefined) {
  if (!isoString) return "-"
  try {
    return format(new Date(isoString), "yyyy-MM-dd HH:mm")
  } catch {
    return "-"
  }
}

function isExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date()
}

export function RedeemCardList({ refreshTrigger, onRefresh, filters }: RedeemCardListProps) {
  const [data, setData] = React.useState<RedeemCard[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 20,
  })
  const [totalPages, setTotalPages] = React.useState(1)
  const [totalCount, setTotalCount] = React.useState(0)

  // Dialog states
  const [viewOpen, setViewOpen] = React.useState(false)
  const [adminRedeemOpen, setAdminRedeemOpen] = React.useState(false)
  const [selectedItem, setSelectedItem] = React.useState<RedeemCard | null>(null)

  // Delete state
  const [deletingId, setDeletingId] = React.useState<number | null>(null)

  const load = React.useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const params: GetRedeemCardsParams = {
        page: pagination.pageIndex + 1,
        per_page: pagination.pageSize,
        ...filters
      }

      const response = await redeemCardsApi.getCards(params)
      setData(response.cards)
      setTotalPages(response.pagination.pages)
      setTotalCount(response.pagination.total)
    } catch (err: any) {
      setError(err?.message || "加载失败")
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, filters])

  React.useEffect(() => {
    load()
  }, [load, refreshTrigger])

  const handleDelete = React.useCallback(
    async (id: number) => {
      if (deletingId != null) return

      try {
        setDeletingId(id)
        await redeemCardsApi.deleteCard(id)
        toast.success("删除成功")
        await load()
      } catch (err: any) {
        toast.error(err?.message || "删除失败")
      } finally {
        setDeletingId(null)
      }
    },
    [deletingId, load]
  )

  const handleView = (item: RedeemCard) => {
    setSelectedItem(item)
    setViewOpen(true)
  }

  const handleAdminRedeem = (item: RedeemCard) => {
    setSelectedItem(item)
    setAdminRedeemOpen(true)
  }

  const handleCopyCode = async (item: RedeemCard) => {
    if (item.card_code_masked) {
      // 对于列表中的脱敏卡密，需要先获取完整详情
      try {
        const response = await redeemCardsApi.getCardDetail(item.id)
        if (response.card.card_code) {
          await navigator.clipboard.writeText(response.card.card_code)
          toast.success("卡密已复制到剪贴板")
        }
      } catch (err: any) {
        toast.error("获取完整卡密失败")
      }
    }
  }

  const columns = React.useMemo<ColumnDef<RedeemCard>[]>(() => {
    return [
      {
        id: "card_info",
        header: () => <div className="ml-3">卡密信息</div>,
        cell: ({ row }) => {
          const item = row.original
          const cardCode = item.card_code_masked || item.card_code || ''
          return (
            <div className="ml-3 min-w-[200px] flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-muted rounded-lg">
                <Gift className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="flex flex-col">
                <div className="font-mono text-sm font-medium">{cardCode}</div>
                <div className="text-xs text-muted-foreground">ID: {item.id}</div>
              </div>
            </div>
          )
        },
      },
      {
        id: "quota_amount",
        header: "额度",
        cell: ({ row }) => {
          const quota = row.original.quota_amount
          return (
            <div className="w-24">
              <span className="font-mono text-sm font-medium">
                {quota.toLocaleString()}
              </span>
            </div>
          )
        },
      },
      {
        id: "status",
        header: "状态",
        cell: ({ row }) => {
          const item = row.original
          const expired = isExpired(item.expires_at)

          if (item.is_used) {
            return (
              <Badge variant="outline">
                已使用
              </Badge>
            )
          } else if (expired) {
            return (
              <Badge variant="destructive">
                已过期
              </Badge>
            )
          } else {
            return (
              <Badge variant="default">
                有效
              </Badge>
            )
          }
        },
      },
      {
        id: "expires_at",
        header: "过期时间",
        cell: ({ row }) => {
          const expiresAt = row.original.expires_at
          const expired = isExpired(expiresAt)
          return (
            <div className={cn(
              "whitespace-nowrap tabular-nums text-sm",
              expired && !row.original.is_used ? "text-destructive font-medium" : "text-muted-foreground"
            )}>
              {formatTs(expiresAt)}
            </div>
          )
        },
      },
      {
        id: "usage_info",
        header: "使用信息",
        cell: ({ row }) => {
          const item = row.original
          if (item.is_used && item.used_by_user_id) {
            return (
              <div className="text-sm">
                <div className="font-medium">用户ID: {item.used_by_user_id}</div>
                <div className="text-xs text-muted-foreground">
                  {formatTs(item.used_at)}
                </div>
              </div>
            )
          }
          return (
            <div className="text-sm text-muted-foreground">未使用</div>
          )
        },
      },
      {
        id: "created_at",
        header: "创建时间",
        cell: ({ row }) => (
          <div className="whitespace-nowrap tabular-nums text-sm">
            {formatTs(row.original.created_at)}
          </div>
        ),
      },
      {
        id: "actions",
        header: () => <div className="text-right mr-3">操作</div>,
        cell: ({ row }) => {
          const item = row.original
          const isDeleting = deletingId === item.id
          const canDelete = !item.is_used
          const canRedeem = !item.is_used && !isExpired(item.expires_at)

          return (
            <div className="flex justify-end mr-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="data-[state=open]:bg-muted text-muted-foreground flex size-8 cursor-pointer"
                    title="操作"
                  >
                    <Ellipsis className="size-4" />
                    <span className="sr-only">操作</span>
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => handleView(item)}
                  >
                    <Eye className="mr-2 size-4" />
                    查看详情
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => handleCopyCode(item)}
                  >
                    <Copy className="mr-2 size-4" />
                    复制卡密
                  </DropdownMenuItem>

                  {canRedeem && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={() => handleAdminRedeem(item)}
                      >
                        <Users className="mr-2 size-4" />
                        代理兑换
                      </DropdownMenuItem>
                    </>
                  )}

                  {canDelete && (
                    <>
                      <DropdownMenuSeparator />
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <DropdownMenuItem
                            className="cursor-pointer text-destructive focus:text-destructive"
                            onSelect={(e) => e.preventDefault()}
                            disabled={isDeleting}
                          >
                            <Trash2 className="mr-2 size-4" />
                            {isDeleting ? "删除中..." : "删除"}
                          </DropdownMenuItem>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>确认删除</AlertDialogTitle>
                            <AlertDialogDescription>
                              确定要删除这张兑换卡吗？此操作无法撤销。
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>取消</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(item.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              删除
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ]
  }, [deletingId, handleView, handleAdminRedeem, handleCopyCode, handleDelete])

  const table = useReactTable({
    data,
    columns,
    state: {
      pagination,
    },
    pageCount: totalPages,
    manualPagination: true,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  if (loading) return <div className="p-4">加载中...</div>
  if (error) return <div className="text-muted-foreground p-4">{error}</div>

  return (
    <div className="flex flex-col">
      <div className="flex h-full rounded-lg border overflow-hidden">
        <Table className="h-full">
          <TableHeader className="bg-muted sticky top-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="font-medium">
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  没有兑换卡数据
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between px-4 pt-3">
        <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
          共 {totalCount} 条
        </div>

        <div className="flex w-full items-center gap-8 lg:w-fit">
          <div className="hidden items-center gap-2 lg:flex">
            <Label htmlFor="rows-per-page" className="text-sm font-medium">
              每页显示
            </Label>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => table.setPageSize(Number(value))}
            >
              <SelectTrigger size="sm" className="w-20 cursor-pointer" id="rows-per-page">
                <SelectValue placeholder={table.getState().pagination.pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Label htmlFor="rows-per-page" className="text-sm font-medium">
              条
            </Label>
          </div>

          <div className="flex w-fit items-center justify-center text-sm font-medium">
            第 {table.getState().pagination.pageIndex + 1} 页，共 {table.getPageCount()} 页
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to first page</span>
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to previous page</span>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Go to next page</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Go to last page</span>
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* 对话框 */}
      {selectedItem && (
        <>
          <ViewRedeemCardDialog
            open={viewOpen}
            onOpenChange={setViewOpen}
            data={selectedItem}
          />

          <AdminRedeemDialog
            open={adminRedeemOpen}
            onOpenChange={setAdminRedeemOpen}
            data={selectedItem}
            onSuccess={() => {
              onRefresh()
              setAdminRedeemOpen(false)
            }}
          />
        </>
      )}
    </div>
  )
}