import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  reg_id: { type: String, required: true },
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  role: {
    type: String, default: "Student",
    enum: ["Student", "TA", "Professor", "Admin", "Events Office", "Staff"],
  },
  verified: {type: String, default: false}
});

export const user = mongoose.model("User", userSchema);
