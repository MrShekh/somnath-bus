import mongoose, { Schema, Document, Model } from "mongoose"

export interface ITrip extends Document {
  _id: mongoose.Types.ObjectId
  route_id: mongoose.Types.ObjectId
  bus_id: mongoose.Types.ObjectId
  trip_date: string
  status: string
  created_at: Date
}

const TripSchema = new Schema<ITrip>(
  {
    route_id: {
      type: Schema.Types.ObjectId,
      ref: "Route",
      required: true,
    },
    bus_id: {
      type: Schema.Types.ObjectId,
      ref: "Bus",
      required: true,
    },
    trip_date: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      default: "scheduled",
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  }
)

// Compound unique index to prevent duplicate trips
TripSchema.index({ route_id: 1, bus_id: 1, trip_date: 1 }, { unique: true })

const Trip: Model<ITrip> =
  mongoose.models.Trip || mongoose.model<ITrip>("Trip", TripSchema)

export default Trip
