import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["Student", "TA", "Professor", "Admin", "Events Office", "Staff"],
  },
});

export async function fetch(id) {}
