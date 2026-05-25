import mongoose, { Schema, Document, Model } from "mongoose"

export interface IBooking extends Document {
  _id: mongoose.Types.ObjectId
  booking_ref: string
  trip_id: mongoose.Types.ObjectId
  passenger_name: string
  passenger_phone: string
  passenger_age: number
  passenger_gender: string
  seat_number: string
  status: "pending" | "confirmed" | "cancelled"
  fare_paid: number
  booked_by?: mongoose.Types.ObjectId
  created_at: Date
  updated_at: Date
}

const BookingSchema = new Schema<IBooking>(
  {
    booking_ref: {
      type: String,
      required: true,
      unique: true,
    },
    trip_id: {
      type: Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
    },
    passenger_name: {
      type: String,
      required: true,
      trim: true,
    },
    passenger_phone: {
      type: String,
      required: true,
    },
    passenger_age: {
      type: Number,
    },
    passenger_gender: {
      type: String,
    },
    seat_number: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
    fare_paid: {
      type: Number,
      required: true,
    },
    booked_by: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
)

// Partial unique index: prevent double booking for active seats
BookingSchema.index(
  { trip_id: 1, seat_number: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["confirmed", "pending"] } },
  }
)

const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema)

export default Booking
