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
  Edit,
  Trash2,
  Plus,
  Play,
  Square,
  Copy,
} from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

import { botsApi, botControlApi } from "@/api"
import type { TelegramBot } from "@/api/types"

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

import { CreateTelegramBotDialog } from "./create-telegram-bot-dialog"
import { EditTelegramBotDialog } from "./edit-telegram-bot-dialog"
import { ViewTelegramBotDialog } from "./view-telegram-bot-dialog"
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

function formatTs(isoString: string | null | undefined) {
  if (!isoString) return "-"
  try {
    return format(new Date(isoString), "yyyy-MM-dd HH:mm")
  } catch {
    return "-"
  }
}

export function TelegramBotList({ className }: { className?: string }) {
  const [data, setData] = React.useState<TelegramBot[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  // Dialog states
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const [viewOpen, setViewOpen] = React.useState(false)
  const [selectedItem, setSelectedItem] = React.useState<TelegramBot | null>(null)

  // Delete and control states
  const [deletingId, setDeletingId] = React.useState<number | null>(null)
  const [controllingId, setControllingId] = React.useState<number | null>(null)
  const [botStatuses, setBotStatuses] = React.useState<Record<number, boolean>>({})

  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  })

  const load = React.useCallback(async () => {
    try {
      setLoading(true)
      const result = await botsApi.getAll()
      setData(result)
      setError(null)

      // 获取Bot运行状态
      const statuses: Record<number, boolean> = {}
      for (const bot of result) {
        try {
          const isRunning = await botControlApi.isRunning(bot.id)
          statuses[bot.id] = isRunning
        } catch {
          statuses[bot.id] = false
        }
      }
      setBotStatuses(statuses)
    } catch (err: any) {
      setError(err?.message || "加载失败")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  const handleDelete = React.useCallback(
    async (id: number) => {
      if (deletingId != null) return

      try {
        setDeletingId(id)
        await botsApi.delete(id)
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

  const handleBotControl = React.useCallback(
    async (botId: number, action: "start" | "stop") => {
      if (controllingId != null) return

      try {
        setControllingId(botId)

        if (action === "start") {
          await botControlApi.start({ bot_id: botId })
          toast.success("Bot启动成功")
        } else {
          await botControlApi.stop({ bot_id: botId })
          toast.success("Bot停止成功")
        }

        // 更新状态
        setBotStatuses(prev => ({
          ...prev,
          [botId]: action === "start"
        }))
      } catch (err: any) {
        toast.error(err?.message || `Bot${action === "start" ? "启动" : "停止"}失败`)
      } finally {
        setControllingId(null)
      }
    },
    [controllingId]
  )

  const handleView = (item: TelegramBot) => {
    setSelectedItem(item)
    setViewOpen(true)
  }

  const handleEdit = (item: TelegramBot) => {
    setSelectedItem(item)
    setEditOpen(true)
  }

  const columns = React.useMemo<ColumnDef<TelegramBot>[]>(() => {
    return [
      {
        id: "name",
        header: () => <div className="ml-3">Bot名称</div>,
        cell: ({ row }) => {
          const item = row.original
          const isRunning = botStatuses[item.id]
          return (
            <div className="ml-3 min-w-[200px] flex items-center gap-2">
              <div className="flex flex-col">
                <div className="font-medium">{item.name}</div>
                {item.username && (
                  <div className="text-sm text-muted-foreground">@{item.username}</div>
                )}
              </div>
              <div className={cn(
                "w-2 h-2 rounded-full",
                isRunning ? "bg-green-500" : "bg-gray-400"
              )} />
            </div>
          )
        },
      },
      {
        id: "token",
        header: "Token",
        cell: ({ row }) => {
          const token = row.original.token
          const maskedToken = token.length > 20
            ? `${token.slice(0, 10)}...${token.slice(-10)}`
            : token
          return (
            <div className="min-w-[200px] font-mono text-sm">
              {maskedToken}
            </div>
          )
        },
      },
      {
        id: "description",
        header: "描述",
        cell: ({ row }) => {
          const desc = row.original.description
          return (
            <div className="min-w-[200px] max-w-[300px]">
              <div className="line-clamp-2 text-sm text-muted-foreground">
                {desc || "-"}
              </div>
            </div>
          )
        },
      },
      {
        id: "status",
        header: "状态",
        cell: ({ row }) => {
          const item = row.original
          const isActive = item.is_active
          const isRunning = botStatuses[item.id]

          return (
            <div className="flex flex-col gap-1">
              <Badge variant={isActive ? "default" : "secondary"}>
                {isActive ? "激活" : "禁用"}
              </Badge>
              <Badge variant={isRunning ? "default" : "outline"} className="text-xs">
                {isRunning ? "运行中" : "已停止"}
              </Badge>
            </div>
          )
        },
      },
      {
        id: "created_at",
        header: "创建时间",
        cell: ({ row }) => (
          <div className="whitespace-nowrap tabular-nums">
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
          const isControlling = controllingId === item.id
          const isRunning = botStatuses[item.id]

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
                    onClick={() => {
                      toast.success("已复制Token")
                      navigator.clipboard?.writeText(item.token)
                    }}
                  >
                    <Copy className="mr-2 size-4" />
                    复制Token
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => handleBotControl(item.id, isRunning ? "stop" : "start")}
                    disabled={isControlling}
                  >
                    {isRunning ? (
                      <Square className="mr-2 size-4" />
                    ) : (
                      <Play className="mr-2 size-4" />
                    )}
                    {isControlling
                      ? (isRunning ? "停止中..." : "启动中...")
                      : (isRunning ? "停止Bot" : "启动Bot")
                    }
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => handleEdit(item)}
                  >
                    <Edit className="mr-2 size-4" />
                    编辑
                  </DropdownMenuItem>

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
                          确定要删除Bot "{item.name}" 吗？此操作不可撤销。
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>取消</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(item.id)}
                        >
                          删除
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ]
  }, [botStatuses, deletingId, controllingId, handleView, handleEdit, handleDelete, handleBotControl])

  const table = useReactTable({
    data,
    columns,
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  if (loading) return <div className="p-4">加载中...</div>
  if (error) return <div className="text-red-500 p-4">{error}</div>

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex items-center justify-end mb-4">
        <Button onClick={() => setCreateOpen(true)} className="cursor-pointer">
          <Plus className="mr-2 size-4" />
          创建Telegram Bot
        </Button>
      </div>

      <div className="flex h-full rounded-lg border overflow-hidden">
        <Table className="h-full">
          <TableHeader className="bg-muted sticky top-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} colSpan={header.colSpan}>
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
                  没有Bot数据
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between px-4 pt-3">
        <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
          共 {data.length} 条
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
            第 {table.getState().pagination.pageIndex + 1} / {table.getPageCount()} 页
          </div>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex cursor-pointer"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">回到第一页</span>
              <ChevronsLeft />
            </Button>

            <Button
              variant="outline"
              className="size-8 cursor-pointer"
              size="icon"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">上一页</span>
              <ChevronLeft />
            </Button>

            <Button
              variant="outline"
              className="size-8 cursor-pointer"
              size="icon"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">下一页</span>
              <ChevronRight />
            </Button>

            <Button
              variant="outline"
              className="hidden size-8 lg:flex cursor-pointer"
              size="icon"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">最后一页</span>
              <ChevronsRight />
            </Button>
          </div>
        </div>
      </div>

      <CreateTelegramBotDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={load}
      />

      {selectedItem && (
        <>
          <EditTelegramBotDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            data={selectedItem}
            onSuccess={load}
          />
          <ViewTelegramBotDialog
            open={viewOpen}
            onOpenChange={setViewOpen}
            data={selectedItem}
          />
        </>
      )}
    </div>
  )
}