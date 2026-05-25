"use client"

import { LogOut } from "lucide-react"
import { logout } from "@/app/actions/auth"

export function LogoutButton() {
  return (
    <button
      onClick={() => logout()}
      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20 dark:hover:text-red-300 transition-colors text-left"
    >
      <LogOut className="h-4 w-4" />
      <span className="text-sm font-medium">Log out</span>
    </button>
  )
}
