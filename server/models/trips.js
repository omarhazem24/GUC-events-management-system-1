import mongoose from "mongoose";

const tripSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    location: { type: String, required: true },
    price: { type: Number, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    shortDesc: { type: String, required: true },
    capacity: { type: Number, required: true }, 
    registrationDeadline: { type: Date, required: true }
},{timestamps: true });

export const Trip = mongoose.model("Trip", tripSchema);
