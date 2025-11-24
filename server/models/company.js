import mongoose from "mongoose";

const company_schema = new mongoose.Schema({
  name: { type: String, required: true },
  vendor_id: { type: String },
  tax_card_file: { type: mongoose.Schema.Types.ObjectId, ref: "File" },
  logo_file: { type: mongoose.Schema.Types.ObjectId, ref: "File" },
});

export const Company = mongoose.model("Company", company_schema);
