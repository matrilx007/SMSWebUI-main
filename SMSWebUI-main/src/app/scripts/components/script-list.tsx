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
  Code2,
  PlaySquare,
} from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

import { scriptsApi } from "@/api"
import type { Script } from "@/api/types"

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

import { CreateScriptDialog } from "./create-script-dialog"
import { EditScriptDialog } from "./edit-script-dialog"
import { ViewScriptDialog } from "./view-script-dialog"
import { ExecuteScriptDialog } from "./execute-script-dialog"
import { ExecuteAllScriptsDialog } from "./execute-all-scripts-dialog"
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

export function ScriptList({ className }: { className?: string }) {
  const [data, setData] = React.useState<Script[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  // Dialog states
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const [viewOpen, setViewOpen] = React.useState(false)
  const [executeOpen, setExecuteOpen] = React.useState(false)
  const [executeAllOpen, setExecuteAllOpen] = React.useState(false)
  const [selectedItem, setSelectedItem] = React.useState<Script | null>(null)

  // Delete and execution states
  const [deletingId, setDeletingId] = React.useState<number | null>(null)
  const [executingId, setExecutingId] = React.useState<number | null>(null)

  // Filter states
  const [statusFilter, setStatusFilter] = React.useState<string>("all")
  const [availabilityFilter, setAvailabilityFilter] = React.useState<string>("all")

  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  })

  const load = React.useCallback(async () => {
    try {
      setLoading(true)

      const params: any = {
        page: pagination.pageIndex + 1,
        per_page: pagination.pageSize,
      }

      if (statusFilter === "enabled") params.enabled = true
      if (statusFilter === "disabled") params.enabled = false
      if (availabilityFilter === "available") params.is_available = true
      if (availabilityFilter === "unavailable") params.is_available = false

      const result = await scriptsApi.getScripts(params)
      setData(result.scripts)
      setError(null)
    } catch (err: any) {
      setError(err?.message || "加载失败")
    } finally {
      setLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, statusFilter, availabilityFilter])

  React.useEffect(() => {
    load()
  }, [load])

  const handleDelete = React.useCallback(
    async (id: number) => {
      if (deletingId != null) return

      try {
        setDeletingId(id)
        await scriptsApi.deleteScript(id)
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

  const handleExecute = React.useCallback(
    async (id: number, txt?: string) => {
      if (executingId != null) return

      try {
        setExecutingId(id)
        const result = await scriptsApi.executeScript(id, { txt })
        if (result.success) {
          toast.success("脚本执行成功")
          if (result.output) {
            console.log("脚本输出:", result.output)
          }
        } else {
          toast.error("脚本执行失败")
        }
        await load()
      } catch (err: any) {
        toast.error(err?.message || "执行失败")
      } finally {
        setExecutingId(null)
      }
    },
    [executingId, load]
  )

  const columns = React.useMemo<ColumnDef<Script>[]>(
    () => [
      {
        accessorKey: "name",
        header: "脚本名称",
        cell: ({ row }) => (
          <div className="font-medium">{row.getValue("name")}</div>
        ),
      },
      {
        accessorKey: "enabled",
        header: "启用状态",
        cell: ({ row }) => {
          const enabled = row.getValue("enabled") as boolean
          return (
            <Badge variant={enabled ? "default" : "secondary"}>
              {enabled ? "启用" : "禁用"}
            </Badge>
          )
        },
      },
      {
        accessorKey: "is_available",
        header: "可用状态",
        cell: ({ row }) => {
          const available = row.getValue("is_available") as boolean
          return (
            <Badge variant={available ? "default" : "destructive"}>
              {available ? "可用" : "不可用"}
            </Badge>
          )
        },
      },
      {
        accessorKey: "last_output",
        header: "最后输出",
        cell: ({ row }) => {
          const output = row.getValue("last_output") as string | null
          if (!output) return <span className="text-muted-foreground">无</span>
          return (
            <div className="max-w-[300px] truncate" title={output}>
              {output}
            </div>
          )
        },
      },
      {
        accessorKey: "updated_at",
        header: "更新时间",
        cell: ({ row }) => formatTs(row.getValue("updated_at")),
      },
      {
        id: "actions",
        header: "操作",
        cell: ({ row }) => {
          const script = row.original
          const isExecuting = executingId === script.id
          const isDeleting = deletingId === script.id

          return (
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex h-8 w-8 p-0 data-[state=open]:bg-muted"
                  >
                    <Ellipsis className="h-4 w-4" />
                    <span className="sr-only">打开菜单</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[160px]">
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedItem(script)
                      setViewOpen(true)
                    }}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    查看详情
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedItem(script)
                      setEditOpen(true)
                    }}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    编辑
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedItem(script)
                      setExecuteOpen(true)
                    }}
                    disabled={!script.enabled}
                  >
                    <Code2 className="mr-2 h-4 w-4" />
                    执行脚本
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onSelect={(e) => e.preventDefault()}
                        disabled={isDeleting}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        删除
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>确认删除</AlertDialogTitle>
                        <AlertDialogDescription>
                          确定要删除脚本 "{script.name}" 吗？此操作不可撤销。
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>取消</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(script.id)}
                          disabled={isDeleting}
                        >
                          {isDeleting ? "删除中..." : "删除"}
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
    ],
    [deletingId, executingId, handleDelete, handleExecute]
  )

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    state: {
      pagination,
    },
    manualPagination: false,
  })

  if (error) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="rounded-md border border-destructive/50 p-4">
          <div className="text-sm text-destructive">{error}</div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* 工具栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* 状态过滤器 */}
          <div className="flex items-center space-x-2">
            <Label htmlFor="status-filter">状态:</Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[120px]" id="status-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="enabled">启用</SelectItem>
                <SelectItem value="disabled">禁用</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 可用性过滤器 */}
          <div className="flex items-center space-x-2">
            <Label htmlFor="availability-filter">可用性:</Label>
            <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
              <SelectTrigger className="w-[120px]" id="availability-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="available">可用</SelectItem>
                <SelectItem value="unavailable">不可用</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => setExecuteAllOpen(true)}
            variant="outline"
          >
            <PlaySquare className="mr-2 h-4 w-4" />
            执行所有
          </Button>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            新建脚本
          </Button>
        </div>
      </div>

      {/* 表格 */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  加载中...
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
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
                  暂无数据
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* 分页 */}
      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          共 {table.getFilteredRowModel().rows.length} 条记录
        </div>
        <div className="flex items-center space-x-6 lg:space-x-8">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">每页行数</p>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                table.setPageSize(Number(value))
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue placeholder={table.getState().pagination.pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-[100px] items-center justify-center text-sm font-medium">
            第 {table.getState().pagination.pageIndex + 1} 页，共{" "}
            {table.getPageCount()} 页
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">跳转到首页</span>
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">跳转到上一页</span>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">跳转到下一页</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">跳转到末页</span>
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* 对话框 */}
      <CreateScriptDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={load}
      />

      <ExecuteAllScriptsDialog
        open={executeAllOpen}
        onOpenChange={setExecuteAllOpen}
        onSuccess={load}
      />

      {selectedItem && (
        <>
          <EditScriptDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            script={selectedItem}
            onSuccess={load}
          />
          <ViewScriptDialog
            open={viewOpen}
            onOpenChange={setViewOpen}
            script={selectedItem}
          />
          <ExecuteScriptDialog
            open={executeOpen}
            onOpenChange={setExecuteOpen}
            script={selectedItem}
            onSuccess={load}
          />
        </>
      )}
    </div>
  )
}