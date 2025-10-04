// server.js
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";

dotenv.config();

const app = express();

// Connect DB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ DB connection failed:", err));

app.get("/api/test", (req, res) => {
  res.json({ msg: "Hello from backend!" });
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));
