import mongoose from "mongoose";
import { userSchema, user } from "./user.js";

const participantSchema = new mongoose.Schema(userSchema.obj);

const tripSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    event_type: { type: String, required: true, default: "Trip"},
    location: { type: String, required: true },
    price: { type: Number, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    shortDesc: { type: String, required: true },
    capacity: { type: Number, required: true },
    participants: { type: [participantSchema], default: []},
    registrationDeadline: { type: Date, required: true },
    archived: {type: String, default: "False"}
},{timestamps: true, autoIndex: false });


export const Trip = mongoose.model("Trip", tripSchema);
