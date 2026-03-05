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
import type { TelegramBot, TelegramUser, ChatRecord, UpdateChatRecordRequest } from "@/api/types"

const schema = z.object({
  user_id: z.number(),
  bot_id: z.number(),
  message_id: z.string().optional(),
  content: z.string().min(1, "消息内容不能为空"),
  message_type: z.string().min(1, "消息类型不能为空"),
  is_from_user: z.boolean(),
})

type FormData = z.infer<typeof schema>

interface EditChatRecordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: ChatRecord
  bots: TelegramBot[]
  users: TelegramUser[]
}

export function EditChatRecordDialog({
  open,
  onOpenChange,
  onSuccess,
  data,
  bots,
  users,
}: EditChatRecordDialogProps) {
  const [loading, setLoading] = React.useState(false)

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    values: {
      user_id: data.user_id,
      bot_id: data.bot_id,
      message_id: data.message_id?.toString() || "",
      content: data.content,
      message_type: data.message_type,
      is_from_user: data.is_from_user,
    },
  })

  const onSubmit = async (values: FormData) => {
    try {
      setLoading(true)
      const request: UpdateChatRecordRequest = {
        user_id: values.user_id,
        bot_id: values.bot_id,
        message_id: values.message_id && values.message_id !== "" ? Number(values.message_id) : undefined,
        content: values.content,
        message_type: values.message_type,
        is_from_user: values.is_from_user,
      }

      await chatRecordsApi.update(data.id, request)
      toast.success("聊天记录更新成功")
      onOpenChange(false)
      onSuccess()
    } catch (error: any) {
      toast.error(error?.message || "更新失败")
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
          <DialogTitle>编辑聊天记录</DialogTitle>
          <DialogDescription>
            修改聊天记录信息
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
                  <Select onValueChange={field.onChange} value={field.value}>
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
                {loading ? "保存中..." : "保存"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}