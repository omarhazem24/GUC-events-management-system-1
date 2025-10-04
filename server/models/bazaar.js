import mongoose from "mongoose";

const attendee_schema = new mongoose.Schema({
    vendor_id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    booth_size: { type: String, enum: ["Small", "Medium", "Large"], required: true }
});

const bazaar_schema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    start_date: { type: Date },
    end_date: { type: Date },
    location: { type: String },
    description: { type: String },
    registration_deadline: { type: Date },
    attendee_count: { type: Number, default: 0 },
    attendees: { 
        type: [attendee_schema], 
        default: [],
        validate: {
            validator: function(v) {
                return Array.isArray(v) && v.length >= 1 && v.length <= 5;
            },
            message: "Attendees must be between 1 and 5."
        }
    }
});

export const Bazaar = mongoose.model("Bazaar", bazaar_schema);
export const Attendee = mongoose.model("Attendee", attendee_schema);