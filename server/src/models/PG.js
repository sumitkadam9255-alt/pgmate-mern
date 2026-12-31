import mongoose from "mongoose";

const pgSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, maxlength: 2000 },
  city: { type: String, required: true, trim: true },
  area: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  gender: { type: String, enum: ["Boys", "Girls", "Co-living"], required: true },
  monthlyRent: { type: Number, required: true, min: 0 },
  deposit: { type: Number, default: 0, min: 0 },
  sharing: { type: Number, enum: [1, 2, 3, 4], required: true },
  food: { type: String, default: "Not included" },
  amenities: [{ type: String }],
  images: [{ type: String }],
  contactPhone: { type: String, default: "" },
  availableBeds: { type: Number, default: 1, min: 0 },
  totalBeds: { type: Number, default: 1, min: 1 },
  location: { lat: Number, lng: Number },
  mapUrl: { type: String, default: "" },
  approvalStatus: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  rejectionNote: { type: String, default: "" },
  isActive: { type: Boolean, default: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

pgSchema.index({ title: "text", city: "text", area: "text", description: "text" });
export default mongoose.model("PG", pgSchema);
