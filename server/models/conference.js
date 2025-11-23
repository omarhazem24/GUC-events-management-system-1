import mongoose from "mongoose";
import { comment_schema } from "./comments.js";
import { rating_schema } from "./ratings.js";

const conferenceSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  event_type: { type: String, required: true, default: "Conference" },

  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },

  startTime: { type: String, required: true },
  endTime: { type: String, required: true },

  shortDescription: { type: String, required: true },
  fullAgenda: { type: String, required: true },

  websiteLink: { type: String, required: true },

  budget: { type: Number, required: true },
  fundingSource: {
    type: String,
    enum: ["External", "GUC"],
    required: true,
  },
  extraResources: { type: String, default: "" },

  createdBy: {
    type: String,
    default: "Events Office",
  },
  archived: { type: Boolean, default: false },
  allowedRoles: {
    type: [String],
    enum: ["Student", "Staff", "Professor", "TA", "Events Office", "Admin"],
    default: ["Student", "Staff", "Professor", "TA"],
  },
  comments: { type: [comment_schema], default: [] },
  ratings: { type: [rating_schema], default: [] },
});

export const conference = mongoose.model("conference", conferenceSchema);
