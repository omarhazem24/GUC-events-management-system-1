import mongoose from "mongoose";

export const comment_schema = new mongoose.Schema({
    created_by: {type: String, required: true},
    content: {type: String, required: true},
    event_type: {type: String, enum: ["Bazaar", "Workshop", "Conference", "Gym Session", "Trip", "Platform Booth"], required: true},
    event_id: {type: String, required: true}
});

export const Comments = mongoose.model("Comments", comment_schema);