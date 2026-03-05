import { TelegramUserList } from "./components/telegram-user-list"

export default function TelegramUserPage() {
  return (
    <div className="flex flex-col space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">用户管理</h1>
        <p className="text-muted-foreground">
          管理所有Telegram用户信息
        </p>
      </div>
      <TelegramUserList />
    </div>
  )
}