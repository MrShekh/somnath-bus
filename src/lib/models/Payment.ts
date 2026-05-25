import mongoose, { Schema, Document, Model } from "mongoose"

export interface IPayment extends Document {
  _id: mongoose.Types.ObjectId
  booking_id: mongoose.Types.ObjectId
  amount: number
  method: "Cash" | "UPI" | "Card"
  upi_ref?: string
  status: "pending" | "completed" | "failed" | "refunded"
  created_at: Date
}

const PaymentSchema = new Schema<IPayment>(
  {
    booking_id: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    method: {
      type: String,
      enum: ["Cash", "UPI", "Card"],
      required: true,
    },
    upi_ref: {
      type: String,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "completed",
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  }
)

const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema)

export default Payment
