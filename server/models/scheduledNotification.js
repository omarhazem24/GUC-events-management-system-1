import mongoose from "mongoose";

export const scheduledNotificationSchema = new mongoose.Schema({
  email: { type: String, required: true },
  title: { type: String },
  message: { type: String },
  eventId: { type: String },
  deliverAt: { type: Date, required: true },
  sent: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export const ScheduledNotification = mongoose.model(
  "ScheduledNotification",
  scheduledNotificationSchema
);
