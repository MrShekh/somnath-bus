"use server"

import { connectDB } from "@/lib/db"
import Booking from "@/lib/models/Booking"
import Payment from "@/lib/models/Payment"
import { revalidatePath } from "next/cache"

export async function bookTickets(formData: any) {
  await connectDB()

  const tripId = formData.tripId
  const seats = formData.seats as string[]
  const passengerName = formData.passengerName
  const passengerPhone = formData.passengerPhone
  const passengerAge = parseInt(formData.passengerAge || "0")
  const passengerGender = formData.passengerGender
  const paymentMethod = formData.paymentMethod
  const farePerSeat = formData.farePerSeat
  const totalFare = farePerSeat * seats.length

  const bookingRef = `BUS-${new Date().getTime().toString().substring(5)}`

  try {
    // Create a booking record for each seat
    const bookingPromises = seats.map(async (seatId) => {
      return Booking.create({
        booking_ref: `${bookingRef}-${seatId}`,
        trip_id: tripId,
        passenger_name: passengerName,
        passenger_phone: passengerPhone,
        passenger_age: passengerAge,
        passenger_gender: passengerGender,
        seat_number: seatId,
        status: "confirmed",
        fare_paid: farePerSeat,
      })
    })

    const results = await Promise.all(bookingPromises)

    // Insert payment record for the primary booking
    if (results[0]) {
      await Payment.create({
        booking_id: results[0]._id,
        amount: totalFare,
        method: paymentMethod,
        status: "completed",
      })
    }
  } catch (error: any) {
    console.error("Booking errors:", error)
    throw new Error("Failed to book one or more seats. They might be taken.")
  }

  // Revalidate dashboard and booking page
  revalidatePath("/")
  revalidatePath("/booking")

  return { success: true, bookingRef }
}
