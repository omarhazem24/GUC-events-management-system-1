import mongoose from "mongoose";

const verify_token_schema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  token: { type: String, required: true, unique:true },
});

export const verifying_token = mongoose.model("Veryifying_Token", verify_token_schema);