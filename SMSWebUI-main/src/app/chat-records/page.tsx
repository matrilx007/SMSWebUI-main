import { ChatRecordList } from "./components/chat-record-list"

export default function ChatRecordPage() {
  return (
    <div className="flex flex-col space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">聊天记录管理</h1>
        <p className="text-muted-foreground">
          查看和管理所有用户与Bot的聊天记录
        </p>
      </div>
      <ChatRecordList />
    </div>
  )
}