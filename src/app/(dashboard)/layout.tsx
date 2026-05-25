import { ReactNode } from "react"
import { getUser } from "@/app/actions/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "./sidebar"
import { OnboardingTour } from "@/components/OnboardingTour"

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getUser()

  if (!user) {
    redirect("/login")
  }

  return (
    <div className="flex h-screen bg-neutral-100 dark:bg-neutral-900">
      <Sidebar userEmail={user?.email} />
      <main className="flex-1 overflow-auto">
        <div className="h-full p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      <OnboardingTour />
    </div>
  )
}

