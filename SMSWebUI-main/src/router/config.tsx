import { lazy } from "react"
import { Navigate } from "react-router-dom"
import { AppLayout } from "@/components/app-layout"
import { ProtectedRoute } from "@/components/protected-route"

// 懒加载组件 - 统一使用 app 目录
const HomePage = lazy(() => import("@/app/home/page"))
const LoginPage = lazy(() => import("@/app/login/page"))
const NetworkRequestPage = lazy(() => import("@/app/network-requests/page"))
const TelegramBotPage = lazy(() => import("@/app/telegram-bots/page"))
const UsersPage = lazy(() => import("@/app/users/page"))
const ChatRecordsPage = lazy(() => import("@/app/chat-records/page"))
const ProxyPoolsPage = lazy(() => import("@/app/proxy-pools/page"))
const RedeemCardsPage = lazy(() => import("@/app/redeem-cards/page"))
const ScriptPage = lazy(() => import("@/app/scripts/page"))

export interface RouteConfig {
  path: string
  element: React.ReactNode
  children?: RouteConfig[]
  fullscreen?: boolean // 新增全屏标识
}

export const routes: RouteConfig[] = [
  {
    path: "/",
    element: <HomePage />,
    fullscreen: true // 首页全屏显示，不需要鉴权
  },
  {
    path: "/login",
    element: <LoginPage />, // 登录页不使用AppLayout和ProtectedRoute
    fullscreen: true // 登录页全屏显示
  },
  {
    path: "/network-requests",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <NetworkRequestPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: "/scripts",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <ScriptPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: "/telegram-bots",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <TelegramBotPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: "/users",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <UsersPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: "/chat-records",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <ChatRecordsPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: "/proxy-pools",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <ProxyPoolsPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: "/redeem-cards",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <RedeemCardsPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  // 默认重定向
  {
    path: "*",
    element: <Navigate to="/" replace />
  }
]