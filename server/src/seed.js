import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import PG from "./models/PG.js";

await connectDB();
const email = "demo.owner@pgmate.test";
let owner = await User.findOne({ email });
if (!owner) owner = await User.create({ name: "PGMate Demo Owner", email, password: await bcrypt.hash("Demo1234", 12), role: "owner" });
await PG.deleteMany({ owner: owner._id });
const demo = [
 {title:"Urban Nest PG",description:"Comfortable shared accommodation with meals, Wi-Fi and housekeeping. Please contact the owner to confirm current vacancy.",city:"Pune",area:"Kharadi",address:"Kharadi, Pune, Maharashtra",gender:"Boys",monthlyRent:4500,deposit:4500,sharing:3,food:"Breakfast + Dinner",amenities:["Wi-Fi","Meals","Laundry","CCTV"],images:["https://images.unsplash.com/photo-1615874694520-474822394e73?auto=format&fit=crop&w=1000&q=80"],contactPhone:"",availableBeds:2},
 {title:"Olive Co-living",description:"Furnished shared home for students and professionals with a comfortable common lounge.",city:"Pune",area:"Viman Nagar",address:"Viman Nagar, Pune, Maharashtra",gender:"Co-living",monthlyRent:7800,deposit:7800,sharing:2,food:"Breakfast + Dinner",amenities:["Wi-Fi","AC","Meals","Housekeeping"],images:["https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80"],contactPhone:"",availableBeds:2},
 {title:"Bloom Women's Stay",description:"Women's accommodation with furnished rooms and secure access. Confirm facilities and policies with owner.",city:"Pune",area:"Baner",address:"Baner, Pune, Maharashtra",gender:"Girls",monthlyRent:8500,deposit:8500,sharing:2,food:"Breakfast",amenities:["CCTV","Wi-Fi","AC"],images:["https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1000&q=80"],contactPhone:"",availableBeds:1},
 {title:"Maple Residency",description:"Shared PG accommodation close to everyday conveniences and public transport.",city:"Pune",area:"Wakad",address:"Wakad, Pune, Maharashtra",gender:"Boys",monthlyRent:6200,deposit:6200,sharing:2,food:"Dinner",amenities:["Parking","Wi-Fi","Meals"],images:["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80"],contactPhone:"",availableBeds:1},
 {title:"Serene Spaces",description:"Private room option in a calm residential neighbourhood with housekeeping.",city:"Pune",area:"Aundh",address:"Aundh, Pune, Maharashtra",gender:"Girls",monthlyRent:9800,deposit:9800,sharing:1,food:"Breakfast + Dinner",amenities:["AC","CCTV","Housekeeping"],images:["https://images.unsplash.com/photo-1600210492493-0946911123ea?auto=format&fit=crop&w=1000&q=80"],contactPhone:"",availableBeds:1}
];
await PG.insertMany(demo.map(item => ({...item, owner: owner._id, totalBeds: item.availableBeds, approvalStatus: "Approved", isActive: true})));
console.log("Demo listings inserted. Demo owner login: demo.owner@pgmate.test / Demo1234");
await mongoose.disconnect();
