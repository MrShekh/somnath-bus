"use server"

import { connectDB } from "@/lib/db"
import Bus from "@/lib/models/Bus"
import { revalidatePath } from "next/cache"

export async function getBuses() {
  try {
    await connectDB()
    const buses = await Bus.find().sort({ created_at: -1 }).populate("route_id").lean()

    // Convert _id to string id for frontend compatibility
    return buses.map((bus: any) => ({
      id: bus._id.toString(),
      bus_number: bus.bus_number,
      bus_name: bus.bus_name,
      seat_layout: bus.seat_layout,
      total_seats: bus.total_seats,
      route_id: bus.route_id ? bus.route_id._id.toString() : null,
      route_name: bus.route_id ? bus.route_id.route_name : null,
      departure_time: bus.departure_time,
      arrival_time: bus.arrival_time,
      created_at: bus.created_at,
    }))
  } catch (error) {
    console.error("Error fetching buses:", error)
    return []
  }
}

export async function addBus(formData: FormData) {
  await connectDB()

  const bus_number = formData.get("bus_number") as string
  const bus_name = formData.get("bus_name") as string
  const seat_layout = formData.get("seat_layout") as string
  const total_seats = parseInt(formData.get("total_seats") as string)
  const route_id = formData.get("route_id") as string
  const departure_time = formData.get("departure_time") as string
  const arrival_time = formData.get("arrival_time") as string

  try {
    await Bus.create({
      bus_number,
      bus_name,
      seat_layout,
      total_seats,
      route_id: route_id || null,
      departure_time: departure_time ? departure_time + ":00" : null,
      arrival_time: arrival_time ? arrival_time + ":00" : null,
    })
  } catch (error: any) {
    console.error("Error adding bus:", error)
    if (error.code === 11000) {
      throw new Error("A bus with this number already exists")
    }
    throw new Error(error.message || "Failed to add bus")
  }

  revalidatePath("/manager/buses")
  return { success: true }
}

export async function deleteBus(id: string) {
  await connectDB()

  try {
    const result = await Bus.findByIdAndDelete(id)
    if (!result) {
      throw new Error("Bus not found")
    }
  } catch (error: any) {
    console.error("Error deleting bus:", error)
    throw new Error(error.message || "Failed to delete bus")
  }

  revalidatePath("/manager/buses")
  return { success: true }
}
