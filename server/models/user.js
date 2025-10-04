import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  reg_id: { type: String },
  first_name: { type: String },
  last_name: { type: String },
  role: {
    type: String,
    enum: [
      "Student",
      "TA",
      "Professor",
      "Admin",
      "Events Office",
      "Staff",
      "Vendor",
    ],
  },
  verified: { type: String, default: false },
  company_name: { type: String },
  state: { type: String, enum: ["Active", "Blocked"], default: "Active" },
});

export const user = mongoose.model("User", userSchema);
