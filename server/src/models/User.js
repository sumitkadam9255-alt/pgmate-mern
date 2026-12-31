import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phone: { type: String, trim: true, default: "" },
  role: { type: String, enum: ["user", "owner", "admin"], default: "user" },
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "PG" }],
  verification: { status: { type: String, enum: ["Not submitted", "Pending", "Verified", "Rejected"], default: "Not submitted" }, documentUrl: String, documentPublicId: String, submittedAt: Date, reviewedAt: Date, reviewNote: String }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
