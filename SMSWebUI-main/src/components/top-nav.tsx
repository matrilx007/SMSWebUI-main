"use client"

import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { navigationData } from "@/lib/navigation"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/custom/theme-toggle"
import { useAuth } from "@/contexts/auth-context"
import { LogOut, User } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"

export function TopNav() {
  const location = useLocation()
  const { user, logout } = useAuth()

  // Flatten all navigation items for the top nav
  const allNavItems = navigationData.flatMap(group => group.items)

  const handleLogout = async () => {
    try {
      await logout()
      toast.success("Successfully logged out")
    } catch (error) {
      toast.error("Logout failed")
      console.error("Logout error:", error)
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-2 absolute ml-10">
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="text-lg font-bold">S</span>
          </div>
          <span className="hidden font-bold sm:inline-block">SMS WebUI</span>
        </div>

        <div className="flex items-center space-x-2 w-[120px]"></div>

        {/* Navigation Links - Centered */}
        <nav className="flex items-center space-x-1 text-sm font-medium">
          {allNavItems.map((item) => (
            <Button
              key={item.url}
              variant={location.pathname === item.url ? "default" : "ghost"}
              size="sm"
              asChild
              className="mx-3"
            >
              <Link
                to={item.url}
                className={cn(
                  "flex items-center space-x-2",
                  location.pathname === item.url && "bg-accent"
                )}
              >
                {item.icon && <item.icon className="h-4 w-4" />}
                <span>{item.title}</span>
              </Link>
            </Button>
          ))}
        </nav>

        {/* User Menu and Theme Toggle */}
        <div className="flex items-center space-x-2 w-[120px] justify-end mr-10">
          <ThemeToggle />

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="relative h-8 w-8 rounded-full">
                  <User className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user.username}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      Administrator
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  )
}