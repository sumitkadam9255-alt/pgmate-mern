import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import { connectDB } from "./config/db.js";
await connectDB();
const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) { console.error("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in server/.env"); process.exit(1); }
const email=ADMIN_EMAIL.toLowerCase().trim();
const existing=await User.findOne({email});
if(existing){existing.role="admin";existing.name=ADMIN_NAME;existing.password=await bcrypt.hash(ADMIN_PASSWORD,12);await existing.save();console.log("Admin account updated:",email)}
else{await User.create({name:ADMIN_NAME,email,password:await bcrypt.hash(ADMIN_PASSWORD,12),role:"admin"});console.log("Admin account created:",email)}
await mongoose.disconnect();
