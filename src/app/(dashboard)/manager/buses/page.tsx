import { getBuses } from "@/app/actions/buses"
import { getRoutes } from "@/app/actions/routes"
import { BusesClient } from "./client"

export const dynamic = "force-dynamic"

export default async function BusesManagerPage() {

  const buses = await getBuses()
  const routes = await getRoutes()
  
  return <BusesClient initialBuses={buses || []} routes={routes || []} />
}
