"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Eye, Edit, Trash2, RefreshCw } from "lucide-react"
import { proxyPoolsApi } from "@/api"
import type { ProxyPool } from "@/api/types"
import type { ProxyPoolFilters } from "./proxy-pool-filters"
import { toast } from "sonner"
import { EditProxyPoolDialog } from "./edit-proxy-pool-dialog"
import { ViewProxyPoolDialog } from "./view-proxy-pool-dialog"

interface ProxyPoolListProps {
  refreshTrigger: number
  onRefresh: () => void
  filters: ProxyPoolFilters
}

export function ProxyPoolList({ refreshTrigger, onRefresh, filters }: ProxyPoolListProps) {
  const [proxyPools, setProxyPools] = useState<ProxyPool[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPool, setSelectedPool] = useState<ProxyPool | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)

  // 获取代理池列表
  const fetchProxyPools = async () => {
    try {
      setLoading(true)
      const data = await proxyPoolsApi.getProxyPools(filters)
      setProxyPools(data)
    } catch (error) {
      toast.error("获取代理池列表失败")
      console.error("Failed to fetch proxy pools:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProxyPools()
  }, [refreshTrigger, filters])

  // 删除代理池
  const handleDelete = async (id: number) => {
    try {
      await proxyPoolsApi.deleteProxyPool(id)
      toast.success("代理池删除成功")
      onRefresh()
    } catch (error) {
      toast.error("删除代理池失败")
      console.error("Failed to delete proxy pool:", error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <RefreshCw className="h-6 w-6 animate-spin" />
        <span className="ml-2">加载中...</span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>名称</TableHead>
            <TableHead>类型</TableHead>
            <TableHead>地址</TableHead>
            <TableHead>端口</TableHead>
            <TableHead>启用状态</TableHead>
            <TableHead>存活状态</TableHead>
            <TableHead>成功率</TableHead>
            <TableHead>响应时间</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {proxyPools.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                暂无代理池数据
              </TableCell>
            </TableRow>
          ) : (
            proxyPools.map((pool) => (
              <TableRow key={pool.id}>
                <TableCell className="font-medium">{pool.name}</TableCell>
                <TableCell>
                  <Badge variant="outline">{pool.proxy_type.toUpperCase()}</Badge>
                </TableCell>
                <TableCell>{pool.host}</TableCell>
                <TableCell>{pool.port}</TableCell>
                <TableCell>
                  <Badge variant={pool.enabled ? "default" : "secondary"}>
                    {pool.enabled ? "启用" : "禁用"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={pool.is_active ? "default" : "destructive"}>
                    {pool.is_active ? "存活" : "离线"}
                  </Badge>
                </TableCell>
                <TableCell>
                  {pool.success_count + pool.failure_count > 0
                    ? `${((pool.success_count / (pool.success_count + pool.failure_count)) * 100).toFixed(1)}%`
                    : "N/A"
                  }
                </TableCell>
                <TableCell>
                  {pool.response_time ? `${pool.response_time}s` : "N/A"}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">打开菜单</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => {
                          setSelectedPool(pool)
                          setViewDialogOpen(true)
                        }}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        查看详情
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setSelectedPool(pool)
                          setEditDialogOpen(true)
                        }}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        编辑
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDelete(pool.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* 编辑对话框 */}
      <EditProxyPoolDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        proxyPool={selectedPool}
        onSuccess={onRefresh}
      />

      {/* 查看对话框 */}
      <ViewProxyPoolDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        proxyPool={selectedPool}
      />
    </div>
  )
}