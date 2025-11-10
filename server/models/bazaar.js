import mongoose from "mongoose";
import { comment_schema } from "./comments.js";
import { rating_schema } from "./ratings.js";

const attendee_schema = new mongoose.Schema({
  vendor_id: { type: String, required: true },
  company_name: { type: String },
  booth_size: {
    type: String,
    enum: ["2x2", "4x4"],
    required: true,
  },
  names: {
    type: [String],
    required: true,
    validate: {
      validator: function (v) {
        return Array.isArray(v) && v.length >= 1 && v.length <= 5;
      },
      message: "Names must be between 1 and 5.",
    },
  },
  emails: {
    type: [String],
    required: true,
    validate: {
      validator: function (v) {
        return Array.isArray(v) && v.length === this.names.length;
      },
      message: "Emails array length must match names array length.",
    },

    ids: {
      type: [String],
      validate: {
        validator(v) {
          return Array.isArray(v) && v.length <= this.names.length;
        },
        message: "IDs array length must match names array length.",
      },
    },
  },

  // 🆕 Vendor participation tracking
  status: {
    type: String,
    enum: ["Pending", "Accepted", "Rejected"],
    default: "Pending",
  },
  requestDate: { type: Date, default: Date.now },
  decisionDate: { type: Date },
  remarks: { type: String },
});

const bazaar_schema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  event_type: { type: String, required: true, default: "Bazaar" },
  start_date: { type: Date },
  end_date: { type: Date },
  location: { type: String },
  description: { type: String },
  registration_deadline: { type: Date },
  attendee_count: { type: Number, default: 0 },
  attendees: {
    type: [attendee_schema],
    default: undefined,
    validate: {
      validator: function (v) {
        if (v === undefined) return true;
        return Array.isArray(v) && v.length >= 1 && v.length <= 5;
      },
      message: "Attendees must be between 1 and 5.",
    },
  },
  archived: { type: String, default: "False" },
  comments: { type: [comment_schema], default: [] },
  ratings: { type: [rating_schema], default: [] },
});

export const Bazaar = mongoose.model("Bazaar", bazaar_schema);
export const Attendee = mongoose.model("Attendee", attendee_schema);
