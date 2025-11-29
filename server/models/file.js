import mongoose from "mongoose";

const fileSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    path: { type: String, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    relatedEntity: {
      entityType: {
        type: String,
        enum: ["BazaarApplication", "PlatformApplication", "Company"],
        required: true,
      },
      entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
    },
    category: {
      type: String,
      enum: [
        "Bazaar Attendee ID",
        "Booth Attendee ID",
        "Company Tax Card",
        "Company Logo",
        "Payment Invoice",
        "Other",
      ],
      required: true,
    },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
    uploadDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

fileSchema.index({ owner: 1, category: 1 });
fileSchema.index({ "relatedEntity.entityType": 1, "relatedEntity.entityId": 1 });

const File = mongoose.model("File", fileSchema);
export default File;
