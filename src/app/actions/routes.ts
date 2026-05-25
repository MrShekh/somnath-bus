"use server"

import { connectDB } from "@/lib/db"
import Route from "@/lib/models/Route"
import { revalidatePath } from "next/cache"

export async function getRoutes() {
  try {
    await connectDB()
    const routes = await Route.find().sort({ created_at: -1 }).lean()

    return routes.map((route) => ({
      id: route._id.toString(),
      route_name: route.route_name,
      source_city: route.source_city,
      destination_city: route.destination_city,
      departure_time: route.departure_time || "",
      arrival_time: route.arrival_time || "",
      duration: route.duration,
      fare: route.fare,
      days_of_operation: route.days_of_operation,
      created_at: route.created_at,
    }))
  } catch (error) {
    console.error("Error fetching routes:", error)
    return []
  }
}

export async function addRoute(formData: FormData) {
  await connectDB()

  const route_name = formData.get("route_name") as string
  const source_city = formData.get("source_city") as string
  const destination_city = formData.get("destination_city") as string
  const duration = formData.get("duration") as string
  const fare = parseFloat(formData.get("fare") as string)

  const days_of_operation = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

  try {
    await Route.create({
      route_name,
      source_city,
      destination_city,
      duration,
      fare,
      days_of_operation,
    })
  } catch (error: any) {
    console.error("Error adding route:", error)
    throw new Error(error.message || "Failed to add route")
  }

  revalidatePath("/manager/routes")
  revalidatePath("/booking")
  return { success: true }
}

export async function deleteRoute(id: string) {
  await connectDB()

  try {
    const result = await Route.findByIdAndDelete(id)
    if (!result) {
      throw new Error("Route not found")
    }
  } catch (error: any) {
    console.error("Error deleting route:", error)
    throw new Error(error.message || "Failed to delete route")
  }

  revalidatePath("/manager/routes")
  revalidatePath("/booking")
  return { success: true }
}
