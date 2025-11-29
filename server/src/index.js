import { ConnectDB } from "../config/db.js";
import app from "./app.js";

async function bootstrap() {
  await ConnectDB();
  app.listen(5000, () => {
    console.log("API Listening on localhost:5000/");
  });
  // Start scheduled notifications worker (runs every minute)
  try {
    const { ScheduledNotification } = await import("../models/scheduledNotification.js");
    const { notification } = await import("../models/notifications.js");
    setInterval(async () => {
      try {
        const now = new Date();
        const due = await ScheduledNotification.find({ sent: false, deliverAt: { $lte: now } }).lean();
        for (const s of due) {
          try {
            await notification.findOneAndUpdate(
              { email: s.email },
              { $push: { notifications: { title: s.title, message: s.message, read: false, createdAt: new Date() } } },
              { upsert: true, new: true }
            );
            await ScheduledNotification.updateOne({ _id: s._id }, { sent: true });
          } catch (err) {
            console.error("Failed to deliver scheduled notification", s, err);
          }
        }
      } catch (err) {
        console.error("Scheduled notification worker error:", err);
      }
    }, 60 * 1000);
  } catch (err) {
    console.error("Failed to start scheduled notifications worker:", err);
  }
}
bootstrap();
