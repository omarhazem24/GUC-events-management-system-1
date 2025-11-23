import mongoose from "mongoose";
import { userSchema, user } from "./user.js";
import { comment_schema } from "./comments.js";

const participantSchema = new mongoose.Schema(userSchema.obj);

const gymSessionSchema = new mongoose.Schema({
    location:{type: String, required: true},
    event_type: { type: String, required: true, default: "Gym Session"},
    dateTime:{type:Date,required:true},
    Duration:{type:Number,required:true},
    type:{type:String,enum:["Yoga","Pilates","Aerobics","Zumba","Cross-circuit","Kick-Boxing"]},
    maxParticipants:{type:Number,required:true},
    participants:{ type: [participantSchema], default: []},
    archived: {type: Boolean, default: false},
    allowedRoles: {
      type: [String],
      enum: ["Student", "Staff", "Professor", "TA", "Events Office", "Admin"],
      default: ["Student", "Staff", "Professor", "TA"],
    },
    comments: {type: [comment_schema], default: []}
},{timestamps: true });

export const GymSession = mongoose.model('GymSession',gymSessionSchema);