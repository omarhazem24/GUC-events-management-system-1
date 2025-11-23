import mongoose from "mongoose";
import { comment_schema } from "./comments.js";
import { rating_schema } from "./ratings.js";
import { userSchema } from "./user.js";

const participantSchema = new mongoose.Schema(userSchema.obj);

const tripSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    event_type: { type: String, required: true, default: "Trip" },
    location: { type: String, required: true },
    price: { type: Number, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    shortDesc: { type: String, required: true },
    capacity: { type: Number, required: true },
    participants: { type: [participantSchema], default: [] },
    confirmed_participants: { type: [participantSchema], default: [] },
    registrationDeadline: { type: Date, required: true },
    archived: { type: Boolean, default: false },
    allowedRoles: {
      type: [String],
      enum: ["Student", "Staff", "Professor", "TA", "Events Office", "Admin"],
      default: ["Student", "Staff", "Professor", "TA"],
    },
    comments: { type: [comment_schema], default: [] },
    ratings: { type: [rating_schema], default: [] },
  },
  { timestamps: true, autoIndex: false }
);

export const Trip = mongoose.model("Trip", tripSchema);
