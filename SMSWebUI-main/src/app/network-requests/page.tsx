import { NetworkRequestList } from "./components/network-request-list"

export default function NetworkRequestPage() {
  return (
    <div className="flex flex-col space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">网络请求管理</h1>
        <p className="text-muted-foreground">
          管理所有网络请求记录
        </p>
      </div>
      <NetworkRequestList />
    </div>
  )
}