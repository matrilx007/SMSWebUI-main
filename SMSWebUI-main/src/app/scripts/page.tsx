import { ScriptList } from "./components/script-list"

export default function ScriptPage() {
  return (
    <div className="flex flex-col space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">脚本管理</h1>
        <p className="text-muted-foreground">
          管理 Python 脚本的创建、编辑、执行和监控
        </p>
      </div>
      <ScriptList />
    </div>
  )
}