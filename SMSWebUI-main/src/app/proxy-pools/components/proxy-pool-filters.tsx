"use client"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { X } from "lucide-react"
import type { ProxyType } from "@/api/types"

export interface ProxyPoolFilters {
  enabled?: boolean
  is_active?: boolean
  proxy_type?: ProxyType
}

interface ProxyPoolFiltersProps {
  filters: ProxyPoolFilters
  onFiltersChange: (filters: ProxyPoolFilters) => void
  onClearFilters: () => void
}

export function ProxyPoolFiltersComponent({ filters, onFiltersChange, onClearFilters }: ProxyPoolFiltersProps) {
  const hasActiveFilters = Object.values(filters).some(value => value !== undefined)

  const handleFilterChange = (key: keyof ProxyPoolFilters, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value === "all" ? undefined : value
    })
  }

  const handleRemoveFilter = (key: keyof ProxyPoolFilters) => {
    const newFilters = { ...filters }
    delete newFilters[key]
    onFiltersChange(newFilters)
  }

  return (
    <div className="space-y-4">
      {/* 过滤器选择 */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center space-x-2">
          <label htmlFor="enabled-filter" className="text-sm font-medium">
            启用状态:
          </label>
          <Select
            value={filters.enabled === undefined ? "all" : filters.enabled.toString()}
            onValueChange={(value) => handleFilterChange("enabled", value === "all" ? undefined : value === "true")}
          >
            <SelectTrigger className="w-[120px]" id="enabled-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="true">启用</SelectItem>
              <SelectItem value="false">禁用</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2">
          <label htmlFor="active-filter" className="text-sm font-medium">
            存活状态:
          </label>
          <Select
            value={filters.is_active === undefined ? "all" : filters.is_active.toString()}
            onValueChange={(value) => handleFilterChange("is_active", value === "all" ? undefined : value === "true")}
          >
            <SelectTrigger className="w-[120px]" id="active-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="true">存活</SelectItem>
              <SelectItem value="false">离线</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2">
          <label htmlFor="type-filter" className="text-sm font-medium">
            代理类型:
          </label>
          <Select
            value={filters.proxy_type || "all"}
            onValueChange={(value) => handleFilterChange("proxy_type", value)}
          >
            <SelectTrigger className="w-[120px]" id="type-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部</SelectItem>
              <SelectItem value="http">HTTP</SelectItem>
              <SelectItem value="https">HTTPS</SelectItem>
              <SelectItem value="socks4">SOCKS4</SelectItem>
              <SelectItem value="socks5">SOCKS5</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            清除筛选
          </Button>
        )}
      </div>

      {/* 当前筛选条件显示 */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {filters.enabled !== undefined && (
            <Badge variant="secondary" className="flex items-center gap-1">
              启用状态: {filters.enabled ? "启用" : "禁用"}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0.5"
                onClick={() => handleRemoveFilter("enabled")}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
          {filters.is_active !== undefined && (
            <Badge variant="secondary" className="flex items-center gap-1">
              存活状态: {filters.is_active ? "存活" : "离线"}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0.5"
                onClick={() => handleRemoveFilter("is_active")}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
          {filters.proxy_type && (
            <Badge variant="secondary" className="flex items-center gap-1">
              类型: {filters.proxy_type.toUpperCase()}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0.5"
                onClick={() => handleRemoveFilter("proxy_type")}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}