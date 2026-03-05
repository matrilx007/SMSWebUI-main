"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import { chatRecordsApi } from "@/api"
import type { TelegramBot, TelegramUser, CreateChatRecordRequest } from "@/api/types"

const schema = z.object({
  user_id: z.number(),
  bot_id: z.number(),
  message_id: z.string().optional(),
  content: z.string().min(1, "消息内容不能为空"),
  message_type: z.string().min(1, "消息类型不能为空"),
  is_from_user: z.boolean(),
})

type FormData = z.infer<typeof schema>

interface CreateChatRecordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  bots: TelegramBot[]
  users: TelegramUser[]
}

export function CreateChatRecordDialog({
  open,
  onOpenChange,
  onSuccess,
  bots,
  users,
}: CreateChatRecordDialogProps) {
  const [loading, setLoading] = React.useState(false)

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      user_id: 0,
      bot_id: 0,
      message_id: "",
      content: "",
      message_type: "text",
      is_from_user: true,
    },
  })

  const onSubmit = async (values: FormData) => {
    try {
      setLoading(true)
      const request: CreateChatRecordRequest = {
        user_id: values.user_id,
        bot_id: values.bot_id,
        message_id: values.message_id && values.message_id !== "" ? Number(values.message_id) : undefined,
        content: values.content,
        message_type: values.message_type,
        is_from_user: values.is_from_user,
      }

      await chatRecordsApi.create(request)
      toast.success("聊天记录创建成功")
      onOpenChange(false)
      onSuccess()
      form.reset()
    } catch (error: any) {
      toast.error(error?.message || "创建失败")
    } finally {
      setLoading(false)
    }
  }

  const getUserName = (user: TelegramUser) => {
    if (user.first_name) {
      return `${user.first_name}${user.last_name ? ` ${user.last_name}` : ""}`
    }
    return user.username ? `@${user.username}` : `用户 ${user.id}`
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>创建聊天记录</DialogTitle>
          <DialogDescription>
            添加新的聊天记录到系统中
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="user_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>用户</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(Number(value))}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="选择用户" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {users.map(user => (
                        <SelectItem key={user.id} value={user.id.toString()}>
                          {getUserName(user)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="bot_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bot</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(Number(value))}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="选择Bot" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {bots.map(bot => (
                        <SelectItem key={bot.id} value={bot.id.toString()}>
                          {bot.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>消息类型</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="选择消息类型" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="text">文本</SelectItem>
                      <SelectItem value="photo">图片</SelectItem>
                      <SelectItem value="video">视频</SelectItem>
                      <SelectItem value="document">文档</SelectItem>
                      <SelectItem value="sticker">贴纸</SelectItem>
                      <SelectItem value="audio">音频</SelectItem>
                      <SelectItem value="voice">语音</SelectItem>
                      <SelectItem value="location">位置</SelectItem>
                      <SelectItem value="contact">联系人</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>消息ID（可选）</FormLabel>
                  <FormControl>
                    <Input placeholder="输入消息ID" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>消息内容</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="输入消息内容"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="is_from_user"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>来自用户</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      勾选表示消息来自用户，否则来自Bot
                    </div>
                  </div>
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                取消
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "创建中..." : "创建"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}