"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { proxyPoolsApi } from "@/api"
import type { ProxyPool } from "@/api/types"
import { toast } from "sonner"

const formSchema = z.object({
  name: z.string().min(1, "代理池名称不能为空"),
  proxy_type: z.enum(["http", "https", "socks4", "socks5"] as const),
  host: z.string().min(1, "主机地址不能为空"),
  port: z.number().min(1, "端口必须大于0").max(65535, "端口不能超过65535"),
  username: z.string().optional(),
  password: z.string().optional(),
  enabled: z.boolean(),
})

type FormValues = z.infer<typeof formSchema>

interface EditProxyPoolDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  proxyPool: ProxyPool | null
  onSuccess: () => void
}

export function EditProxyPoolDialog({ open, onOpenChange, proxyPool, onSuccess }: EditProxyPoolDialogProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      proxy_type: "http",
      host: "",
      port: 8080,
      username: "",
      password: "",
      enabled: true,
    },
  })

  // 当代理池数据变化时更新表单
  useEffect(() => {
    if (proxyPool) {
      form.reset({
        name: proxyPool.name,
        proxy_type: proxyPool.proxy_type,
        host: proxyPool.host,
        port: proxyPool.port,
        username: proxyPool.username || "",
        password: proxyPool.password || "",
        enabled: proxyPool.enabled,
      })
    }
  }, [proxyPool, form])

  const onSubmit = async (values: FormValues) => {
    if (!proxyPool) return

    try {
      setLoading(true)
      await proxyPoolsApi.updateProxyPool(proxyPool.id, values)
      toast.success("代理池更新成功")
      onOpenChange(false)
      onSuccess()
    } catch (error) {
      toast.error("更新代理池失败")
      console.error("Failed to update proxy pool:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>编辑代理池</DialogTitle>
          <DialogDescription>
            修改代理服务器配置
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>代理池名称</FormLabel>
                  <FormControl>
                    <Input placeholder="输入代理池名称" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="proxy_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>代理类型</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="选择代理类型" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="http">HTTP</SelectItem>
                      <SelectItem value="https">HTTPS</SelectItem>
                      <SelectItem value="socks4">SOCKS4</SelectItem>
                      <SelectItem value="socks5">SOCKS5</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="host"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>主机地址</FormLabel>
                    <FormControl>
                      <Input placeholder="例如: proxy.example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="port"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>端口</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="8080"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>用户名 (可选)</FormLabel>
                    <FormControl>
                      <Input placeholder="代理认证用户名" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>密码 (可选)</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="代理认证密码" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="enabled"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">启用状态</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      是否启用此代理池
                    </div>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                取消
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "更新中..." : "更新"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}