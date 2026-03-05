"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { X } from "lucide-react"

export interface RedeemCardFilters {
  is_used?: boolean
  is_expired?: boolean
}

interface RedeemCardFiltersProps {
  filters: RedeemCardFilters
  onFiltersChange: (filters: RedeemCardFilters) => void
  onClearFilters: () => void
}

export function RedeemCardFilters({
  filters,
  onFiltersChange,
  onClearFilters,
}: RedeemCardFiltersProps) {
  const hasActiveFilters = Object.values(filters).some(value => value !== undefined)

  const handleUsedChange = (value: string) => {
    if (value === "all") {
      const { is_used, ...rest } = filters
      onFiltersChange(rest)
    } else {
      onFiltersChange({
        ...filters,
        is_used: value === "true"
      })
    }
  }

  const handleExpiredChange = (value: string) => {
    if (value === "all") {
      const { is_expired, ...rest } = filters
      onFiltersChange(rest)
    } else {
      onFiltersChange({
        ...filters,
        is_expired: value === "true"
      })
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="grid gap-2">
        <Label htmlFor="used-filter">使用状态</Label>
        <Select
          value={
            filters.is_used === undefined
              ? "all"
              : filters.is_used
              ? "true"
              : "false"
          }
          onValueChange={handleUsedChange}
        >
          <SelectTrigger className="w-32" id="used-filter">
            <SelectValue placeholder="选择状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="false">未使用</SelectItem>
            <SelectItem value="true">已使用</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="expired-filter">过期状态</Label>
        <Select
          value={
            filters.is_expired === undefined
              ? "all"
              : filters.is_expired
              ? "true"
              : "false"
          }
          onValueChange={handleExpiredChange}
        >
          <SelectTrigger className="w-32" id="expired-filter">
            <SelectValue placeholder="选择状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="false">有效</SelectItem>
            <SelectItem value="true">已过期</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          onClick={onClearFilters}
          className="h-10"
        >
          <X className="mr-2 h-4 w-4" />
          清除筛选
        </Button>
      )}
    </div>
  )
}