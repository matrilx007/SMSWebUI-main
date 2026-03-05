import {
  Home,
  Network,
  Bot,
  Users,
  MessageSquare,
  Shield,
  Gift,
  Code2,
  type LucideIcon,
} from "lucide-react"

export interface NavigationItem {
  title: string
  url: string
  icon?: LucideIcon
  isActive?: boolean
  items?: {
    title: string
    url: string
    isActive?: boolean
  }[]
}

export interface NavigationGroup {
  label: string
  items: NavigationItem[]
}

export const navigationData: NavigationGroup[] = [
  {
    label: "主要功能",
    items: [
      {
        title: "首页",
        url: "/",
        icon: Home,
      },
      {
        title: "网络请求",
        url: "/network-requests",
        icon: Network,
      },
      {
        title: "脚本管理",
        url: "/scripts",
        icon: Code2,
      },
      {
        title: "Telegram Bot",
        url: "/telegram-bots",
        icon: Bot,
      },
      {
        title: "用户管理",
        url: "/users",
        icon: Users,
      },
      {
        title: "聊天记录",
        url: "/chat-records",
        icon: MessageSquare,
      },
      {
        title: "代理池管理",
        url: "/proxy-pools",
        icon: Shield,
      },
      {
        title: "兑换卡管理",
        url: "/redeem-cards",
        icon: Gift,
      },
    ],
  },
  // {
  //   label: "系统管理",
  //   items: [
  //     {
  //       title: "设置",
  //       url: "/settings",
  //       icon: Settings,
  //     },
  //   ],
  // },
]