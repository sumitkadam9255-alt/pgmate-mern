import { Router } from "express";
import PG from "../models/PG.js";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/mine", protect, async (req, res) => {
  const pgs = await PG.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ pgs });
});

router.get("/", async (req, res) => {
  try {
    const { city, gender, maxPrice, sharing, q } = req.query;
    const filter = { isActive: true, approvalStatus: "Approved" };
    if (city) filter.city = new RegExp(`^${String(city).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    if (gender && gender !== "Any") filter.gender = gender;
    if (maxPrice) filter.monthlyRent = { $lte: Number(maxPrice) };
    if (sharing) filter.sharing = Number(sharing);
    if (q) filter.$text = { $search: q };
    const pgs = await PG.find(filter).populate("owner", "name").sort({ createdAt: -1 });
    res.json({ pgs });
  } catch (error) { res.status(500).json({ message: "Could not load PG listings.", error: error.message }); }
});

router.get("/:id", async (req, res) => {
  try {
    const pg = await PG.findOne({ _id: req.params.id, isActive: true, approvalStatus: "Approved" }).populate("owner", "name");
    if (!pg) return res.status(404).json({ message: "PG listing not found." });
    res.json({ pg });
  } catch { res.status(400).json({ message: "Invalid listing ID." }); }
});

router.post("/", protect, async (req, res) => {
  try {
    if (req.user.role !== "owner") return res.status(403).json({ message: "Only owner accounts can publish PG listings." });
    if (req.user.verification?.status !== "Verified") return res.status(403).json({ message: "Complete owner verification and wait for admin approval before publishing listings." });
    const data = { ...req.body, owner: req.user._id, approvalStatus: "Pending", isActive: false };
    delete data._id; delete data.ownerId;
    const pg = await PG.create(data);
    res.status(201).json({ pg });
  } catch (error) { res.status(400).json({ message: "Please check the listing details.", error: error.message }); }
});

router.put("/:id", protect, async (req, res) => {
  try {
    const pg = await PG.findOne({ _id: req.params.id, owner: req.user._id });
    if (!pg) return res.status(404).json({ message: "Listing not found or you do not own it." });
    const allowed = ["title","description","city","area","address","gender","monthlyRent","deposit","sharing","food","amenities","images","contactPhone","totalBeds","location","mapUrl"];
    allowed.forEach(key => { if (req.body[key] !== undefined) pg[key] = req.body[key]; });
    await pg.save();
    res.json({ pg });
  } catch (error) { res.status(400).json({ message: "Could not update listing.", error: error.message }); }
});

router.delete("/:id", protect, async (req, res) => {
  const pg = await PG.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!pg) return res.status(404).json({ message: "Listing not found or you do not own it." });
  res.json({ message: "Listing deleted." });
});

router.post("/:id/favorite", protect, async (req, res) => {
  const pg = await PG.findById(req.params.id);
  if (!pg) return res.status(404).json({ message: "Listing not found." });
  const user = await User.findById(req.user._id);
  const exists = user.favorites.some(id => id.equals(pg._id));
  if (exists) user.favorites.pull(pg._id); else user.favorites.push(pg._id);
  await user.save();
  res.json({ favorited: !exists });
});

router.get("/user/favorites", protect, async (req, res) => {
  const user = await User.findById(req.user._id).populate({ path: "favorites", match: { isActive: true } });
  res.json({ pgs: user.favorites });
});

export default router;
