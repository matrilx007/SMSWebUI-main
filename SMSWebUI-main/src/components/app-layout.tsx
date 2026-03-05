"use client"

import * as React from "react"
import { TopNav } from "@/components/top-nav"

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="container mx-auto py-6">
        {children}
      </main>
    </div>
  )
}