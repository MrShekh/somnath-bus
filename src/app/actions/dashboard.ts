"use server"

import { connectDB } from "@/lib/db"
import Payment from "@/lib/models/Payment"
import Booking from "@/lib/models/Booking"
import Bus from "@/lib/models/Bus"
import Trip from "@/lib/models/Trip"
import Route from "@/lib/models/Route"


export async function getDashboardData() {
  try {
    await connectDB()

    // Fetch Total Revenue
    const revenueResult = await Payment.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ])
    const totalRevenue = revenueResult[0]?.total || 0

    // Fetch Tickets Booked
    const ticketsBooked = await Booking.countDocuments()

    // Fetch Fleet Count
    const totalBuses = await Bus.countDocuments()

    // Fetch Recent Bookings with populated trip -> route & bus
    const recentBookingsRaw = await Booking.find()
      .sort({ created_at: -1 })
      .limit(5)
      .populate({
        path: "trip_id",
        populate: [
          {
            path: "route_id",
            select: "route_name source_city destination_city departure_time arrival_time",
          },
          {
            path: "bus_id",
            select: "bus_number bus_name departure_time arrival_time",
          }
        ]
      })
      .lean()

    const recentBookings = recentBookingsRaw.map((booking: any) => ({
      id: booking._id.toString(),
      booking_ref: booking.booking_ref,
      passenger_name: booking.passenger_name,
      passenger_phone: booking.passenger_phone || "",
      passenger_age: booking.passenger_age || 0,
      passenger_gender: booking.passenger_gender || "",
      seat_number: booking.seat_number,
      status: booking.status,
      fare_paid: booking.fare_paid,
      trip_date: booking.trip_id?.trip_date || "",
      trip: booking.trip_id
        ? {
            route: booking.trip_id.route_id
              ? {
                  route_name: booking.trip_id.route_id.route_name,
                  source_city: booking.trip_id.route_id.source_city,
                  destination_city: booking.trip_id.route_id.destination_city,
                  departure_time: booking.trip_id.bus_id?.departure_time || booking.trip_id.route_id.departure_time || "",
                  arrival_time: booking.trip_id.bus_id?.arrival_time || booking.trip_id.route_id.arrival_time || "",
                }
              : null,
          }
        : null,
    }))

    // Fetch Upcoming Trips for today
    const today = new Date().toISOString().split("T")[0]
    const upcomingTripsRaw = await Trip.find({ trip_date: today })
      .limit(5)
      .populate("bus_id", "bus_number total_seats")
      .populate("route_id", "source_city destination_city departure_time")
      .lean()

    const upcomingTrips = upcomingTripsRaw.map((trip: any) => ({
      id: trip._id.toString(),
      trip_date: trip.trip_date,
      bus: trip.bus_id
        ? {
            bus_number: trip.bus_id.bus_number,
            total_seats: trip.bus_id.total_seats,
          }
        : null,
      route: trip.route_id
        ? {
            source_city: trip.route_id.source_city,
            destination_city: trip.route_id.destination_city,
            departure_time: trip.route_id.departure_time,
          }
        : null,
    }))

    return {
      totalRevenue,
      ticketsBooked: ticketsBooked || 0,
      totalBuses: totalBuses || 0,
      recentBookings: recentBookings || [],
      upcomingTrips: upcomingTrips || [],
    }
  } catch (error) {
    console.error("Error fetching dashboard data:", error)
    return {
      totalRevenue: 0,
      ticketsBooked: 0,
      totalBuses: 0,
      recentBookings: [],
      upcomingTrips: [],
    }
  }
}

export async function getBookingsByDate(dateStr: string) {
  try {
    await connectDB()

    const startOfDay = new Date(dateStr + "T00:00:00.000Z")
    const endOfDay = new Date(dateStr + "T23:59:59.999Z")

    const bookingsRaw = await Booking.find({
      created_at: { $gte: startOfDay, $lte: endOfDay },
    })
      .sort({ created_at: -1 })
      .populate({
        path: "trip_id",
        populate: [
          {
            path: "route_id",
            select: "route_name source_city destination_city departure_time arrival_time",
          },
          {
            path: "bus_id",
            select: "bus_number bus_name departure_time arrival_time",
          }
        ]
      })
      .lean()

    return bookingsRaw.map((booking: any) => ({
      id: booking._id.toString(),
      booking_ref: booking.booking_ref,
      passenger_name: booking.passenger_name,
      passenger_phone: booking.passenger_phone || "",
      passenger_age: booking.passenger_age || 0,
      passenger_gender: booking.passenger_gender || "",
      seat_number: booking.seat_number,
      status: booking.status,
      fare_paid: booking.fare_paid,
      trip_date: booking.trip_id?.trip_date || "",
      trip: booking.trip_id
        ? {
            route: booking.trip_id.route_id
              ? {
                  route_name: booking.trip_id.route_id.route_name,
                  source_city: booking.trip_id.route_id.source_city,
                  destination_city: booking.trip_id.route_id.destination_city,
                  departure_time: booking.trip_id.bus_id?.departure_time || booking.trip_id.route_id.departure_time || "",
                  arrival_time: booking.trip_id.bus_id?.arrival_time || booking.trip_id.route_id.arrival_time || "",
                }
              : null,
          }
        : null,
    }))
  } catch (error) {
    console.error("Error fetching bookings by date:", error)
    return []
  }
}
