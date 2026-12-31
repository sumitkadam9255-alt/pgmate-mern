import { Router } from "express";
import Booking from "../models/Booking.js";
import PG from "../models/PG.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/", protect, async (req, res) => {
  try {
    const { pgId, message, moveInDate, moveOutDate } = req.body;
    const pg = await PG.findOne({ _id: pgId, isActive: true });
    if (!pg || pg.approvalStatus !== "Approved") return res.status(404).json({ message: "This PG is currently unavailable." });
    if (pg.owner.equals(req.user._id)) return res.status(400).json({ message: "You cannot enquire about your own listing." });
    if (!moveInDate || (moveOutDate && new Date(moveOutDate) <= new Date(moveInDate))) return res.status(400).json({ message: "Please provide valid move-in and move-out dates." });
    if (pg.availableBeds < 1) return res.status(409).json({ message: "No beds are currently available." });
    const booking = await Booking.create({ pg: pg._id, user: req.user._id, message, moveInDate, moveOutDate: moveOutDate || undefined });
    res.status(201).json({ booking });
  } catch (error) { res.status(400).json({ message: "Could not send enquiry.", error: error.message }); }
});

router.get("/mine", protect, async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id }).populate("pg", "title city area monthlyRent images").sort({ createdAt: -1 });
  res.json({ bookings });
});

router.get("/received", protect, async (req, res) => {
  const owned = await PG.find({ owner: req.user._id }).select("_id");
  const bookings = await Booking.find({ pg: { $in: owned.map(p => p._id) } }).populate("pg", "title").populate("user", "name email phone").sort({ createdAt: -1 });
  res.json({ bookings });
});

router.patch("/:id/status", protect, async (req, res) => {
  const allowed = ["Contacted", "Approved", "Rejected"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid status." });
  const booking = await Booking.findById(req.params.id).populate("pg");
  if (!booking) return res.status(404).json({ message: "Enquiry not found." });
  if (!booking.pg.owner.equals(req.user._id)) return res.status(403).json({ message: "You cannot update this enquiry." });
  const previousStatus = booking.status;
  if (booking.payment?.status === "Paid" && ["Rejected", "Cancelled"].includes(req.body.status)) return res.status(409).json({ message: "This booking has a completed payment. Process a refund before cancelling it." });
  if (req.body.status === "Contacted" && previousStatus !== "Pending") return res.status(409).json({ message: "Only pending enquiries can be marked contacted." });
  if (req.body.status === "Approved" && previousStatus !== "Approved") {
    const changed = await Booking.findOneAndUpdate({ _id: booking._id, status: { $in: ["Pending", "Contacted"] } }, { $set: { status: "Approved" } }, { new: true });
    if (!changed) return res.status(409).json({ message: "This booking was already updated. Refresh and try again." });
    const reserved = await PG.findOneAndUpdate({ _id: booking.pg._id, availableBeds: { $gt: 0 } }, { $inc: { availableBeds: -1 } }, { new: true });
    if (!reserved) { await Booking.findByIdAndUpdate(booking._id, { status: previousStatus }); return res.status(409).json({ message: "No beds remain available." }); }
    return res.json({ booking: changed });
  }
  if (["Rejected", "Cancelled"].includes(req.body.status) && previousStatus === "Approved") {
    const changed = await Booking.findOneAndUpdate({ _id: booking._id, status: "Approved" }, { $set: { status: req.body.status } }, { new: true });
    if (!changed) return res.status(409).json({ message: "This booking was already updated." });
    await PG.findByIdAndUpdate(booking.pg._id, { $inc: { availableBeds: 1 } });
    return res.json({ booking: changed });
  }
  booking.status = req.body.status;
  await booking.save();
  res.json({ booking });
});

export default router;
