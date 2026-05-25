"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bus, Map, Ticket, LayoutDashboard, Settings } from "lucide-react"
import { LogoutButton } from "./logout-button"

interface SidebarProps {
  userEmail?: string
}

export function Sidebar({ userEmail }: SidebarProps) {
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard"
    }
    return pathname.startsWith(href)
  }

  const getLinkClass = (href: string) => {
    const active = isActive(href)
    if (active) {
      return "flex items-center gap-3 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 font-medium transition-colors"
    }
    return "flex items-center gap-3 px-3 py-2 rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white transition-colors font-medium"
  }

  return (
    <aside id="tour-sidebar" className="w-64 bg-white dark:bg-neutral-950 border-r border-neutral-200 dark:border-neutral-800 flex flex-col">

      <div className="p-6">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">StreamlineBus</h1>
        <p className="text-xs text-neutral-500 mt-1">Agency Management</p>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        <Link href="/dashboard" className={getLinkClass("/dashboard")}>
          <LayoutDashboard className="h-4 w-4" />
          <span className="text-sm font-medium">Dashboard</span>
        </Link>
        <Link href="/booking" className={getLinkClass("/booking")}>
          <Ticket className="h-4 w-4" />
          <span className="text-sm font-medium">Ticket Booking</span>
        </Link>
        <div className="pt-4 pb-2">
          <p className="px-3 text-xs font-semibold text-neutral-400 uppercase tracking-wider">Management</p>
        </div>
        <Link href="/manager/routes" className={getLinkClass("/manager/routes")}>
          <Map className="h-4 w-4" />
          <span className="text-sm font-medium">Route Manager</span>
        </Link>
        <Link href="/manager/buses" className={getLinkClass("/manager/buses")}>
          <Bus className="h-4 w-4" />
          <span className="text-sm font-medium">Buses</span>
        </Link>
      </nav>
      <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
        {userEmail && (
          <div className="px-3 py-2">
            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">{userEmail}</p>
          </div>
        )}
        <Link href="/settings" className={getLinkClass("/settings")}>
          <Settings className="h-4 w-4" />
          <span className="text-sm font-medium">Settings</span>
        </Link>
        <LogoutButton />
      </div>
    </aside>
  )
}
