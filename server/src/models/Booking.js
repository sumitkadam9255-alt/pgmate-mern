import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  pg: { type: mongoose.Schema.Types.ObjectId, ref: "PG", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  message: { type: String, trim: true, maxlength: 1000, default: "" },
  moveInDate: { type: Date, required: true },
  moveOutDate: { type: Date },
  payment: { orderId: String, paymentId: String, amount: Number, currency: String, status: { type: String, enum: ["Not started", "Created", "Paid", "Failed", "Refunded"], default: "Not started" } },
  status: { type: String, enum: ["Pending", "Contacted", "Approved", "Rejected", "Cancelled"], default: "Pending" }
}, { timestamps: true });

export default mongoose.model("Booking", bookingSchema);
