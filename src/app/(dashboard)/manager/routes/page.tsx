import { getRoutes } from "@/app/actions/routes"
import { RoutesClient } from "./client"

export const dynamic = "force-dynamic"

export default async function RoutesManagerPage() {

  const routes = await getRoutes()
  
  return <RoutesClient initialRoutes={routes || []} />
}
