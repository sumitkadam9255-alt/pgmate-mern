import { Router } from "express";
import { protect } from "../middleware/auth.js";
import cloudinary from "../config/cloudinary.js";
const router = Router();
router.post("/signature", protect, async (req,res) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) return res.status(503).json({message:"Cloudinary is not configured. Add credentials to server/.env."});
  const folder = req.body.kind === "verification" ? "pgmate/verification" : "pgmate/listings";
  const timestamp = Math.round(Date.now()/1000);
  const type = req.body.kind === "verification" ? "authenticated" : "upload";
  const params = { timestamp, folder, ...(type === "authenticated" ? { type } : {}) };
  res.json({ cloudName: process.env.CLOUDINARY_CLOUD_NAME, apiKey: process.env.CLOUDINARY_API_KEY, timestamp, folder, type, signature: cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET) });
});
export default router;
