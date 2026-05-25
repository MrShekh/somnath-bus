import mongoose, { Schema, Document, Model } from "mongoose"

export interface IBus extends Document {
  _id: mongoose.Types.ObjectId
  bus_number: string
  bus_name: string
  seat_layout: string
  total_seats: number
  route_id?: mongoose.Types.ObjectId
  departure_time?: string
  arrival_time?: string
  created_at: Date
}

const BusSchema = new Schema<IBus>(
  {
    bus_number: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    bus_name: {
      type: String,
      required: true,
      trim: true,
    },
    seat_layout: {
      type: String,
      required: true,
    },
    total_seats: {
      type: Number,
      required: true,
    },
    route_id: {
      type: Schema.Types.ObjectId,
      ref: "Route",
      required: false,
    },
    departure_time: {
      type: String,
      required: false,
    },
    arrival_time: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  }
)

const Bus: Model<IBus> =
  mongoose.models.Bus || mongoose.model<IBus>("Bus", BusSchema)

export default Bus
