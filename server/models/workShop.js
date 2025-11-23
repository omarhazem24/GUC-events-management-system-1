import mongoose from "mongoose";
import { comment_schema } from "./comments.js";
import { rating_schema } from "./ratings.js";
import { userSchema } from "./user.js";

const workShopSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  event_type: { type: String, required: true, default: "Workshop" },
  location: {
    type: String,
    enum: ["GUC Cairo", "GUC Berlin"],
    required: true,
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  Description: { type: String, required: true },
  agenda: { type: String, required: true },
  faculty: {
    type: String,
    enum: ["MET", "DMET", "IET", "Mechatronics"],
    required: true,
  },
  professors: {
    type: [userSchema],
    required: true,
    default: undefined,
  },
  budget: { type: Number, required: true },
  funding_source: { type: String, enum: ["External", "GUC"], required: true },
  extraResources: { type: String },
  attendees: { type: [userSchema], default: [] },
  confirmed_participants: { type: [userSchema], default: [] },
  capacity: { type: Number, required: true },
  price: { type: Number, required: true },
  regestirationDeadline: { type: Date, required: true },
  createdBy: { type: String, required: true },

  status: {
    type: String,
    enum: ["Pending", "Published", "Rejected", "Needs Edits"],
    default: "Pending",
  },

  allowedRoles: {
    type: [String],
    enum: ["Student", "Staff", "Professor", "TA", "Events Office", "Admin"],
    default: ["Student", "Staff", "Professor", "TA"],
  },

  editRequest: {
    type: String,
    default: "",
  },
  archived: { type: Boolean, default: false },
  comments: { type: [comment_schema], default: [] },
  ratings: { type: [rating_schema], default: [] },
});

export const workShop = mongoose.model("workShop", workShopSchema);
