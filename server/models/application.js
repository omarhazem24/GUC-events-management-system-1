import mongoose from "mongoose";

const application_schema = new mongoose.Schema({
  bazaar: { type: mongoose.Schema.Types.ObjectId, ref: "Bazaar", required: true },
  bazaar_name: { type: String, required: true },
  vendor_id: { type: String, required: true },
  company_name: { type: String },
  booth_size: { type: String, enum: ["2x2", "4x4"], required: true },
  names: { 
      type: [String], 
      required: true,
      validate: {
          validator: function(v) {
              return Array.isArray(v) && v.length >= 1 && v.length <= 5;
          },
          message: "Names must be between 1 and 5."
      }
  },
  emails: { 
      type: [String], 
      required: true,
      validate: {
          validator: function(v) {
              return Array.isArray(v) && v.length === this.names.length;
          },
          message: "Emails array length must match names array length."
      }
  },
    ids: {
        type: [{ type: mongoose.Schema.Types.ObjectId, ref: "File" }],
        validate: {
            validator(v) { return Array.isArray(v) && v.length <= this.names.length; },
            message: "IDs array length must match names array length."
        }
    },

  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },

  submitted_at: { type: Date, default: Date.now }
});

// should prevent duplicate applications
application_schema.index({ bazaar: 1, vendor_id: 1 }, { unique: true });

export const Application = mongoose.model("Application", application_schema);
