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
  Copy,
  Send,
  SendHorizonal,
  FileSpreadsheet,
} from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

import { networkRequestsApi } from "@/api"
import type { NetworkRequest } from "@/api/types"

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

import { CreateNetworkRequestDialog } from "./create-network-request-dialog"
import { EditNetworkRequestDialog } from "./edit-network-request-dialog"
import { ViewNetworkRequestDialog } from "./view-network-request-dialog"
import { SendRequestDialog } from "./send-request-dialog"
import { SendAllRequestsDialog } from "./send-all-requests-dialog"
import { BatchImportDialog } from "@/components/batch-import-dialog"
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

export function NetworkRequestList({ className }: { className?: string }) {
  const [data, setData] = React.useState<NetworkRequest[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  // Dialog states
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const [viewOpen, setViewOpen] = React.useState(false)
  const [sendOpen, setSendOpen] = React.useState(false)
  const [sendAllOpen, setSendAllOpen] = React.useState(false)
  const [batchImportOpen, setBatchImportOpen] = React.useState(false)
  const [selectedItem, setSelectedItem] = React.useState<NetworkRequest | null>(null)

  // Delete state
  const [deletingId, setDeletingId] = React.useState<number | null>(null)

  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  })

  const load = React.useCallback(async () => {
    try {
      setLoading(true)
      const result = await networkRequestsApi.getAll()
      setData(result)
      setError(null)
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
        await networkRequestsApi.delete(id)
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

  const handleSend = React.useCallback(
    (item: NetworkRequest) => {
      setSelectedItem(item)
      setSendOpen(true)
    },
    []
  )

  const handleSendAll = React.useCallback(
    () => {
      setSendAllOpen(true)
    },
    []
  )

  const handleBatchImport = React.useCallback(async () => {
    await load()
  }, [load])

  const handleDownloadTemplate = React.useCallback(async () => {
    return await networkRequestsApi.downloadTemplate()
  }, [])

  const handleBatchImportFile = React.useCallback(async (file: File) => {
    return await networkRequestsApi.batchImport(file)
  }, [])

  const handleView = (item: NetworkRequest) => {
    setSelectedItem(item)
    setViewOpen(true)
  }

  const handleEdit = (item: NetworkRequest) => {
    setSelectedItem(item)
    setEditOpen(true)
  }

  const columns = React.useMemo<ColumnDef<NetworkRequest>[]>(() => {
    return [
      {
        id: "name",
        header: () => <div className="ml-3">请求名称</div>,
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="ml-3 min-w-[200px]">
              <div className="font-medium line-clamp-1">{item.name || "-"}</div>
            </div>
          )
        },
      },
      {
        id: "raw_data_preview",
        header: "请求数据预览",
        cell: ({ row }) => {
          const item = row.original
          const preview = item.raw_data ? item.raw_data.slice(0, 100) + (item.raw_data.length > 100 ? "..." : "") : "-"
          return (
            <div className="min-w-[300px] max-w-[400px]">
              <div className="text-sm text-muted-foreground font-mono line-clamp-2">
                {preview}
              </div>
            </div>
          )
        },
      },
      {
        id: "is_alive",
        header: "状态",
        cell: ({ row }) => {
          const isAlive = row.original.is_alive
          return (
            <div className="w-20">
              <Badge variant={isAlive ? "default" : "outline"}>
                {isAlive ? "存活" : "失效"}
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
        id: "updated_at",
        header: "更新时间",
        cell: ({ row }) => (
          <div className="whitespace-nowrap tabular-nums">
            {formatTs(row.original.updated_at)}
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

                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => {
                      toast.success("已复制请求数据")
                      navigator.clipboard?.writeText(item.raw_data)
                    }}
                  >
                    <Copy className="mr-2 size-4" />
                    复制请求数据
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => handleSend(item)}
                  >
                    <Send className="mr-2 size-4" />
                    发送请求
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
                          确定要删除网络请求 "{item.name}" 吗？此操作不可撤销。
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
  }, [deletingId, handleView, handleEdit, handleDelete, handleSend])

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
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1"></div>
        <Button
          onClick={handleSendAll}
          disabled={data.length === 0}
          className="gap-2"
        >
          <SendHorizonal className="size-4" />
          测试
        </Button>

        <Button
          variant="outline"
          onClick={() => setBatchImportOpen(true)}
          className="gap-2"
        >
          <FileSpreadsheet className="size-4" />
          批量导入
        </Button>
        <Button
          variant="outline"
          onClick={() => setCreateOpen(true)}
          className="gap-2"
        >
          <Plus className="size-4" />
          创建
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
                  没有网络请求数据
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

      <CreateNetworkRequestDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={load}
      />

      <SendRequestDialog
        open={sendOpen}
        onOpenChange={setSendOpen}
        data={selectedItem}
        onSuccess={load}
      />

      <SendAllRequestsDialog
        open={sendAllOpen}
        onOpenChange={setSendAllOpen}
        onSuccess={load}
      />

      <BatchImportDialog
        open={batchImportOpen}
        onOpenChange={setBatchImportOpen}
        title="批量导入网络请求"
        description="下载模板，填写网络请求数据后导入"
        templateName="network_request_template.xlsx"
        onDownloadTemplate={handleDownloadTemplate}
        onBatchImport={handleBatchImportFile}
        onSuccess={handleBatchImport}
      />

      {selectedItem && (
        <>
          <EditNetworkRequestDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            data={selectedItem}
            onSuccess={load}
          />
          <ViewNetworkRequestDialog
            open={viewOpen}
            onOpenChange={setViewOpen}
            data={selectedItem}
          />
        </>
      )}
    </div>
  )
}