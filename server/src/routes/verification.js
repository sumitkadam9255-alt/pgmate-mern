import { Router } from "express";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
const router = Router();
router.post("/submit", protect, async (req,res) => {
  if (req.user.role !== "owner") return res.status(403).json({message:"Only PG owners can submit verification."});
  const { documentPublicId } = req.body;
  if (!documentPublicId || !documentPublicId.startsWith("pgmate/verification/")) return res.status(400).json({message:"Upload a valid verification document first."});
  const user = await User.findByIdAndUpdate(req.user._id,{ $set:{"verification.status":"Pending","verification.documentPublicId":documentPublicId,"verification.submittedAt":new Date(),"verification.reviewNote":""}},{new:true}).select("-password");
  res.json({message:"Verification submitted for admin review.",verification:user.verification});
});
router.get("/status", protect, async(req,res)=>{ const user=await User.findById(req.user._id).select("verification"); res.json({verification:user.verification}); });
export default router;
