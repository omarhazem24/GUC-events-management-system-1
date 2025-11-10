import mongoose from "mongoose";
import { fav_list_schema } from "./favList.js";

const loyalty_program_schema = new mongoose.Schema({
  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending",
  },
  discount_rate: { type: Number, required: true },
  promo_code: { type: String, required: true },
  terms_conditions: { type: String, required: true },
});

export const userSchema = new mongoose.Schema({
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
  token: { type: String },
  loyalty_program: { type: [loyalty_program_schema], default: [] },
  fav_list: { type: [fav_list_schema], default: [] },
});

export const user = mongoose.model("User", userSchema);
export const LoyaltyProgram = mongoose.model(
  "LoyaltyProgram",
  loyalty_program_schema
);
