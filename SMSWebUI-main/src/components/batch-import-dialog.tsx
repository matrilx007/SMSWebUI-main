"use client"

import { useState, useRef } from "react"
import { Upload, Download, FileSpreadsheet, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface BatchImportResult {
  success: boolean
  message: string
  imported_count: number
  total_requests?: number
  total_proxies?: number
  parse_errors: string[]
  import_errors: string[]
}

interface BatchImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  templateName: string
  onDownloadTemplate: () => Promise<Blob>
  onBatchImport: (file: File) => Promise<BatchImportResult>
  onSuccess?: () => void
}

export function BatchImportDialog({
  open,
  onOpenChange,
  title,
  description,
  templateName,
  onDownloadTemplate,
  onBatchImport,
  onSuccess
}: BatchImportDialogProps) {
  const [file, setFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)

    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && (droppedFile.name.endsWith('.xlsx') || droppedFile.name.endsWith('.xls'))) {
      setFile(droppedFile)
    } else {
      toast.error('请选择 .xlsx 或 .xls 格式的文件')
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      if (selectedFile.name.endsWith('.xlsx') || selectedFile.name.endsWith('.xls')) {
        setFile(selectedFile)
      } else {
        toast.error('请选择 .xlsx 或 .xls 格式的文件')
        e.target.value = ''
      }
    }
  }

  const handleDownloadTemplate = async () => {
    try {
      setIsDownloading(true)
      const blob = await onDownloadTemplate()

      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = templateName
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast.success('模板下载成功')
    } catch (error) {
      console.error('Download template error:', error)
      toast.error('模板下载失败')
    } finally {
      setIsDownloading(false)
    }
  }

  const handleImport = async () => {
    if (!file) {
      toast.error('请选择要导入的文件')
      return
    }

    try {
      setIsLoading(true)
      const result = await onBatchImport(file)

      if (result.success) {
        toast.success(result.message)

        // 显示详细信息
        if (result.import_errors.length > 0) {
          toast.warning(`跳过 ${result.import_errors.length} 条重复数据`)
        }

        onSuccess?.()
        onOpenChange(false)
        setFile(null)
      } else {
        toast.error(result.message || '导入失败')

        // 显示解析错误
        if (result.parse_errors.length > 0) {
          result.parse_errors.forEach((error) => {
            toast.error(error, { duration: 5000 })
          })
        }
      }
    } catch (error) {
      console.error('Import error:', error)
      toast.error('导入失败，请检查文件格式')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    onOpenChange(false)
    setFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* 下载模板 */}
          <div className="space-y-2">
            <Label>第一步：下载导入模板</Label>
            <Button
              variant="outline"
              onClick={handleDownloadTemplate}
              disabled={isDownloading}
              className="w-full"
            >
              {isDownloading ? (
                <>下载中...</>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  下载
                </>
              )}
            </Button>
          </div>

          {/* 文件上传 */}
          <div className="space-y-2">
            <Label>第二步：选择填写好的文件</Label>

            {/* 拖拽区域 */}
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
                dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25",
                file ? "border-green-500 bg-green-50" : ""
              )}
              onDrop={handleDrop}
              onDragOver={handleDrag}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
              />

              {file ? (
                <div className="flex items-center justify-center space-x-2">
                  <FileSpreadsheet className="h-8 w-8 text-green-600" />
                  <div className="text-left">
                    <p className="font-medium text-green-700">{file.name}</p>
                    <p className="text-sm text-green-600">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      setFile(null)
                      if (fileInputRef.current) {
                        fileInputRef.current.value = ''
                      }
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">点击选择文件或拖拽到此处</p>
                    <p className="text-xs text-muted-foreground">
                      支持 .xlsx 和 .xls 格式
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            取消
          </Button>
          <Button
            onClick={handleImport}
            disabled={!file || isLoading}
          >
            {isLoading ? '导入中...' : '开始导入'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}