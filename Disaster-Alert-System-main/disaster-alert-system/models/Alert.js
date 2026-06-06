import mongoose from "mongoose";

const alertSchema = new mongoose.Schema({
  type: { type: String, required: true },        
  location: { type: String, required: true },    
  coords: {
    lat: { type: Number, required: true },       
    lng: { type: Number, required: true },
  },
  severity: { type: String, enum: ["Low", "Moderate", "High"], required: true },
  description: { type: String },
  date: { type: Date, default: Date.now },
  postedBy: { 
  type: mongoose.Schema.Types.ObjectId, 
  ref: "User",
  required: false,     // add this
  default: null        // add this
},
});

export default mongoose.model("Alert", alertSchema);
