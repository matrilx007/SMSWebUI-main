"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, FileSpreadsheet } from "lucide-react"
import { ProxyPoolList } from "./components/proxy-pool-list"
import { CreateProxyPoolDialog } from "./components/create-proxy-pool-dialog"
import { ProxyPoolFiltersComponent, type ProxyPoolFilters } from "./components/proxy-pool-filters"
import { BatchImportDialog } from "@/components/batch-import-dialog"
import { proxyPoolsApi } from "@/api"

export default function ProxyPoolsPage() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [batchImportDialogOpen, setBatchImportDialogOpen] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [filters, setFilters] = useState<ProxyPoolFilters>({})

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  const handleClearFilters = () => {
    setFilters({})
  }

  const handleDownloadTemplate = async () => {
    return await proxyPoolsApi.downloadTemplate()
  }

  const handleBatchImport = async (file: File) => {
    return await proxyPoolsApi.batchImport(file)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">代理池管理</h1>
          <p className="text-muted-foreground">
            管理和配置代理服务器池
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setBatchImportDialogOpen(true)}
          >
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            批量导入
          </Button>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            添加代理池
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>筛选条件</CardTitle>
          <CardDescription>
            根据不同条件筛选代理池
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProxyPoolFiltersComponent
            filters={filters}
            onFiltersChange={setFilters}
            onClearFilters={handleClearFilters}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>代理池列表</CardTitle>
          <CardDescription>
            查看和管理所有代理服务器配置
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProxyPoolList
            refreshTrigger={refreshTrigger}
            onRefresh={handleRefresh}
            filters={filters}
          />
        </CardContent>
      </Card>

      <CreateProxyPoolDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={handleRefresh}
      />

      <BatchImportDialog
        open={batchImportDialogOpen}
        onOpenChange={setBatchImportDialogOpen}
        title="批量导入代理池"
        description="下载模板，填写代理池数据后导入"
        templateName="proxy_pool_template.xlsx"
        onDownloadTemplate={handleDownloadTemplate}
        onBatchImport={handleBatchImport}
        onSuccess={handleRefresh}
      />
    </div>
  )
}