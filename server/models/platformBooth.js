import mongoose from "mongoose";
import { comment_schema } from "./comments.js";
import { rating_schema } from "./ratings.js";

const platform_application = new mongoose.Schema({
  name: { type: String, required: true },
  event_type: { type: String, required: true, default: "Platform Booth" },
  vendor_id: { type: String, required: true },
  company_name: { type: String, required: true },
  booth_size: { type: String, enum: ["2x2", "4x4"], required: true },

  names: {
    type: [String],
    required: true,
    validate: {
      validator(v) {
        return Array.isArray(v) && v.length >= 1 && v.length <= 5;
      },
      message: "Names must be between 1 and 5.",
    },
  },
  emails: {
    type: [String],
    required: true,
    validate: {
      validator(v) {
        return Array.isArray(v) && v.length === this.names.length;
      },
      message: "Emails array length must match names array length.",
    },
  },
  ids: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: "File" }],
    validate: {
      validator(v) {
        return Array.isArray(v) && v.length <= this.names.length;
      },
      message: "IDs array length must match names array length.",
    },
  },

  start_date: { type: Date, required: true },
  end_date: { type: Date, required: true },
  setup_duration: { type: String },
  setup_location: { type: String },

  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },

  submitted_at: { type: Date, default: Date.now },
  archived: { type: Boolean, default: false },
  comments: { type: [comment_schema], default: [] },
  ratings: { type: [rating_schema], default: [] },
});

export const PlatformApplication = mongoose.model(
  "PlatformApplication",
  platform_application
);
