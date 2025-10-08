import mongoose from "mongoose";

const conferenceSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },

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
});

export const conference = mongoose.model("conference", conferenceSchema);
