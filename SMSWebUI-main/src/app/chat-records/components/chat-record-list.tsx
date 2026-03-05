"use client"
const ALL = "__all__" as const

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
  Filter,
} from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

import { chatRecordsApi, botsApi, usersApi } from "@/api"
import type { ChatRecord, TelegramBot, TelegramUser } from "@/api/types"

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

import { CreateChatRecordDialog } from "./create-chat-record-dialog"
import { EditChatRecordDialog } from "./edit-chat-record-dialog"
import { ViewChatRecordDialog } from "./view-chat-record-dialog"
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

export function ChatRecordList({ className }: { className?: string }) {
  const [data, setData] = React.useState<ChatRecord[]>([])
  const [bots, setBots] = React.useState<TelegramBot[]>([])
  const [users, setUsers] = React.useState<TelegramUser[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  // Filter states
  const [filterUserId, setFilterUserId] = React.useState<string>("")
  const [filterBotId, setFilterBotId] = React.useState<string>("")

  // Dialog states
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const [viewOpen, setViewOpen] = React.useState(false)
  const [selectedItem, setSelectedItem] = React.useState<ChatRecord | null>(null)

  // Delete state
  const [deletingId, setDeletingId] = React.useState<number | null>(null)

  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  })

  const load = React.useCallback(async () => {
    try {
      setLoading(true)

      // 构建查询参数
      const params: { user_id?: number; bot_id?: number } = {}
      if (filterUserId) params.user_id = Number(filterUserId)
      if (filterBotId) params.bot_id = Number(filterBotId)

      const [recordsResult, botsResult, usersResult] = await Promise.all([
        chatRecordsApi.getAll(params),
        botsApi.getAll(),
        usersApi.getAll(),
      ])

      setData(recordsResult)
      setBots(botsResult)
      setUsers(usersResult)
      setError(null)
    } catch (err: any) {
      setError(err?.message || "加载失败")
    } finally {
      setLoading(false)
    }
  }, [filterUserId, filterBotId])

  React.useEffect(() => {
    load()
  }, [load])

  const handleDelete = React.useCallback(
    async (id: number) => {
      if (deletingId != null) return

      try {
        setDeletingId(id)
        await chatRecordsApi.delete(id)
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

  const handleView = (item: ChatRecord) => {
    setSelectedItem(item)
    setViewOpen(true)
  }

  const handleEdit = (item: ChatRecord) => {
    setSelectedItem(item)
    setEditOpen(true)
  }

  const getUserName = (userId: number) => {
    const user = users.find(u => u.id === userId)
    if (!user) return `用户 ${userId}`
    return user.first_name ?
      `${user.first_name}${user.last_name ? ` ${user.last_name}` : ""}` :
      (user.username ? `@${user.username}` : `用户 ${userId}`)
  }

  const getBotName = (botId: number) => {
    const bot = bots.find(b => b.id === botId)
    return bot?.name || `Bot ${botId}`
  }

  const columns = React.useMemo<ColumnDef<ChatRecord>[]>(() => {
    return [
      {
        id: "participants",
        header: () => <div className="ml-3">参与者</div>,
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="ml-3 min-w-[200px]">
              <div className="flex flex-col gap-1">
                <div className="text-sm font-medium">
                  {getUserName(item.user_id)}
                </div>
                <div className="text-xs text-muted-foreground">
                  ↔ {getBotName(item.bot_id)}
                </div>
              </div>
            </div>
          )
        },
      },
      {
        id: "message",
        header: "消息内容",
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="min-w-[300px] max-w-[400px]">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant={item.is_from_user ? "default" : "secondary"} className="text-xs">
                  {item.is_from_user ? "用户" : "Bot"}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {item.message_type}
                </Badge>
              </div>
              <div className="text-sm line-clamp-2">
                {item.content}
              </div>
            </div>
          )
        },
      },
      {
        id: "message_id",
        header: "消息ID",
        cell: ({ row }) => {
          const messageId = row.original.message_id
          return (
            <div className="w-20 font-mono text-sm">
              {messageId || "-"}
            </div>
          )
        },
      },
      {
        id: "created_at",
        header: "发送时间",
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
                          确定要删除这条聊天记录吗？此操作不可撤销。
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
  }, [deletingId, users, bots, handleView, handleEdit, handleDelete, getUserName, getBotName])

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
      <div className="flex items-center justify-between mb-4 gap-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="size-4 text-muted-foreground" />
            <Label className="text-sm">筛选:</Label>
          </div>
          <Select value={filterUserId} onValueChange={setFilterUserId}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="选择用户" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>所有用户</SelectItem>
              {users.map(user => (
                <SelectItem key={user.id} value={user.id.toString()}>
                  {getUserName(user.id)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterBotId} onValueChange={setFilterBotId}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="选择Bot" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>所有Bot</SelectItem>
              {bots.map(bot => (
                <SelectItem key={bot.id} value={bot.id.toString()}>
                  {bot.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button onClick={() => setCreateOpen(true)} className="cursor-pointer">
          <Plus className="mr-2 size-4" />
          添加聊天记录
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
                  没有聊天记录数据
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

      <CreateChatRecordDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={load}
        bots={bots}
        users={users}
      />

      {selectedItem && (
        <>
          <EditChatRecordDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            data={selectedItem}
            onSuccess={load}
            bots={bots}
            users={users}
          />
          <ViewChatRecordDialog
            open={viewOpen}
            onOpenChange={setViewOpen}
            data={selectedItem}
            bots={bots}
            users={users}
          />
        </>
      )}
    </div>
  )
}