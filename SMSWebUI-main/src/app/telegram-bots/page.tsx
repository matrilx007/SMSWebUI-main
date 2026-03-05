import { TelegramBotList } from "./components/telegram-bot-list"

export default function TelegramBotPage() {
  return (
    <div className="flex flex-col space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Telegram Bot 管理</h1>
        <p className="text-muted-foreground">
          管理所有 Telegram Bot 配置和运行状态
        </p>
      </div>
      <TelegramBotList />
    </div>
  )
}