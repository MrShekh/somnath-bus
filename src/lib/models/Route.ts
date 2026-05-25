import mongoose, { Schema, Document, Model } from "mongoose"

export interface IRoute extends Document {
  _id: mongoose.Types.ObjectId
  route_name: string
  source_city: string
  destination_city: string
  departure_time?: string
  arrival_time?: string
  duration: string
  fare: number
  days_of_operation: string[]
  created_at: Date
}

const RouteSchema = new Schema<IRoute>(
  {
    route_name: {
      type: String,
      required: true,
      trim: true,
    },
    source_city: {
      type: String,
      required: true,
      trim: true,
    },
    destination_city: {
      type: String,
      required: true,
      trim: true,
    },
    departure_time: {
      type: String,
      required: false,
    },
    arrival_time: {
      type: String,
      required: false,
    },
    duration: {
      type: String,
      required: true,
    },
    fare: {
      type: Number,
      required: true,
    },
    days_of_operation: {
      type: [String],
      required: true,
      default: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  }
)

const Route: Model<IRoute> =
  mongoose.models.Route || mongoose.model<IRoute>("Route", RouteSchema)

export default Route
