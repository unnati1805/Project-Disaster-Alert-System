import mongoose from "mongoose";

const sosSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  message: String,
  coords: { lat: Number, lng: Number },
  locationName: String,
  status: { type: String, enum: ["Pending","Responding","Resolved"], default: "Pending" },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("SOS", sosSchema);
