import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    intentionId: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "EGP" },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "cancelled"],
      default: "pending",
    },
    specialReference: { type: String },
    paymentMethod: { type: String },
    transactionId: { type: String },
    responseData: { type: Object },
  },
  { timestamps: true },
);

export default mongoose.model("Payment", paymentSchema, "payment");
