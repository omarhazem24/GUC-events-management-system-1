import mongoose from "mongoose";

const poll_schema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  start_date: { type: Date, required: true },
  end_date: { type: Date, required: true },
  created_by: { type: String, required: true }, // Events Office user ID
  created_at: { type: Date, default: Date.now },
  
  // Vendors participating in this poll (all requesting booths during same duration)
  vendors: [{
    vendor_id: { type: String, required: true },
    company_name: { type: String, required: true },
    booth_size: { type: String, enum: ["2x2", "4x4"] },
    application_id: { type: mongoose.Schema.Types.ObjectId, ref: "PlatformApplication" },
    votes: { type: Number, default: 0 }
  }],
  
  // Track who has voted (to prevent duplicate votes)
  voters: [{
    user_id: { type: String, required: true },
    voted_for: { type: String, required: true }, // vendor_id they voted for
    voted_at: { type: Date, default: Date.now }
  }],
  
  status: { 
    type: String, 
    enum: ["active", "closed", "ended"], 
    default: "active" 
  }
});

export const Poll = mongoose.model("Poll", poll_schema);

