import mongoose from "mongoose";

const gymSessionSchema = new mongoose.Schema({
    location:{type: String, required: true},
    event_type: { type: String, required: true, default: "Gym Session"},
    dateTime:{type:Date,required:true},
    Duration:{type:Number,required:true},
    type:{type:String,enum:["Yoga","Pilates","Aerobics","Zumba","Cross-circuit","Kick-Boxing"]},
    maxParticipants:{type:Number,required:true}
},{timestamps: true });

export const GymSession = mongoose.model('GymSession',gymSessionSchema);