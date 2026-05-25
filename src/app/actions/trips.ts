"use server"

import { connectDB } from "@/lib/db"
import Trip from "@/lib/models/Trip"
import Bus from "@/lib/models/Bus"
import Booking from "@/lib/models/Booking"

export async function searchTrips(routeId: string, searchDate: string) {
  try {
    await connectDB()

    // 1. Fetch existing trips for this route and date
    let trips = await Trip.find({ route_id: routeId, trip_date: searchDate })
      .populate("route_id")
      .populate("bus_id")
      .lean()

    // 2. Fetch all buses assigned to this route
    const assignedBuses = await Bus.find({ route_id: routeId }).lean()

    if (assignedBuses.length > 0) {
      // Ensure a trip exists for each assigned bus
      for (const bus of assignedBuses) {
        const tripExists = (trips || []).some(
          (t: any) => t.bus_id && t.bus_id._id.toString() === bus._id.toString()
        )
        if (!tripExists) {
          try {
            await Trip.create({
              route_id: routeId,
              bus_id: bus._id,
              trip_date: searchDate,
              status: "scheduled",
            })
          } catch (insertError) {
            console.error("Error auto-creating trip for bus:", insertError)
          }
        }
      }

      // Re-fetch trips now that they are created/verified
      trips = await Trip.find({ route_id: routeId, trip_date: searchDate })
        .populate("route_id")
        .populate("bus_id")
        .lean()
    } else {
      // Fallback: If no buses are explicitly assigned to this route, auto-generate a trip using the first bus found in the fleet for testing
      if (!trips || trips.length === 0) {
        const firstBus = await Bus.findOne().lean()

        if (firstBus) {
          try {
            await Trip.create({
              route_id: routeId,
              bus_id: firstBus._id,
              trip_date: searchDate,
              status: "scheduled",
            })

            // Re-fetch
            trips = await Trip.find({ route_id: routeId, trip_date: searchDate })
              .populate("route_id")
              .populate("bus_id")
              .lean()
          } catch (insertError) {
            console.error("Error auto-creating fallback trip:", insertError)
          }
        }
      }
    }

    // Transform to match the frontend expected format
    return (trips || []).map((trip: any) => ({
      id: trip._id.toString(),
      route_id: trip.route_id._id?.toString() || trip.route_id.toString(),
      bus_id: trip.bus_id._id?.toString() || trip.bus_id.toString(),
      trip_date: trip.trip_date,
      status: trip.status,
      route: trip.route_id._id
        ? {
            id: trip.route_id._id.toString(),
            route_name: trip.route_id.route_name,
            source_city: trip.route_id.source_city,
            destination_city: trip.route_id.destination_city,
            departure_time: trip.bus_id?.departure_time || trip.route_id.departure_time,
            arrival_time: trip.bus_id?.arrival_time || trip.route_id.arrival_time,
            duration: trip.route_id.duration,
            fare: trip.route_id.fare,
            days_of_operation: trip.route_id.days_of_operation,
          }
        : null,
      bus: trip.bus_id._id
        ? {
            id: trip.bus_id._id.toString(),
            bus_number: trip.bus_id.bus_number,
            bus_name: trip.bus_id.bus_name,
            seat_layout: trip.bus_id.seat_layout,
            total_seats: trip.bus_id.total_seats,
          }
        : null,
    }))
  } catch (error) {
    console.error("Error fetching trips:", error)
    return []
  }
}

export async function getSeatsForTrip(tripId: string) {
  try {
    await connectDB()

    // Fetch all bookings for this trip to determine seat statuses
    const bookings = await Booking.find({
      trip_id: tripId,
      status: { $in: ["pending", "confirmed"] },
    }).lean()

    return (bookings || []).map((booking: any) => ({
      id: booking._id.toString(),
      booking_ref: booking.booking_ref,
      trip_id: booking.trip_id.toString(),
      passenger_name: booking.passenger_name,
      passenger_phone: booking.passenger_phone,
      seat_number: booking.seat_number,
      status: booking.status,
      fare_paid: booking.fare_paid,
    }))
  } catch (error) {
    console.error("Error fetching seats:", error)
    return []
  }
}
