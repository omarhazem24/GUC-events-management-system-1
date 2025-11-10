import mongoose from "mongoose";

const singleNotificationSchema = new mongoose.Schema({
  title: { type: String },
  message: { type: String },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export const notificationSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  notifications: { type: [singleNotificationSchema], default: [] },
});

export const notification = mongoose.model("Notification", notificationSchema);
