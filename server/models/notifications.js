import mongoose from "mongoose";

export const notificationSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  title: { type: String },
  message: { type: String },
});

export const notification = mongoose.model("Notification", notificationSchema);
