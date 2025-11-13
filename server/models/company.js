import mongoose from "mongoose";

const company_schema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    vendor_id: { type: String},
    tax_card: { type: String },
    logo: { type: String },
  }
);

export const Company = mongoose.model("Company", company_schema);