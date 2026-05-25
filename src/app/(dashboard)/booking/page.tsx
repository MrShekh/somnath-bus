import { getRoutes } from "@/app/actions/routes"
import { BookingClient } from "./client"

export const dynamic = "force-dynamic"

export default async function BookingPage() {

  const routes = await getRoutes()
  
  return <BookingClient routes={routes || []} />
}
