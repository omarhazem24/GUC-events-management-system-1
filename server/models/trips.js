import mongoose from "mongoose";
import { userSchema, user } from "./user.js";
// import enforceValidation from "./validationPlugin.js";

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
    participants: { type: [participantSchema], default: [],
        
    // WORK IN PROGRESS DATA VALIDATION REVISIT OR REMOVE LATER

                // validate: [
                //     {
                //     validator: async function (arr) {
                //         if (!arr) return true; // nothing to validate

                //         // Document context (save/create)
                //         if (this.capacity != null) {
                //             return arr.length <= this.capacity;
                //         }else{
                //             console.log(this.getQuery().capacity + " " + arr.length )
                //             return arr.length <= this.getQuery().capacity;
                //         }
                //     },
                //         message: props => `Can not register, capacity full`
                //     },
                //     {
                //     validator: function (participants) {
                //         const addresses = participants.map(e => e.email);
                //         return addresses.length === new Set(addresses).size;
                //     },
                //         message: props => `One user can not register for the same trip twice`
                //     }
                // ]
                },
    registrationDeadline: { type: Date, required: true }
},{timestamps: true, autoIndex: false });

// WORK IN PROGRESS DATA VALIDATION REVISIT OR REMOVE LATER

// async function fillUserData(context) {
//     console.log("called")
//   // For each student ID in registered_students, replace with full student data
//   const user_ids = context.getUpdate()?.participants || context.participants;
//   try{
//     for (let i = 0; i < user_ids.length; i++) {
//         console.log("in loop")
//         const id = user_ids[i]._id;
//         console.log(id)
//         if (mongoose.isValidObjectId(id)) {
//             console.log("valid")
//             const registering_user = await user.findById(id);
//             console.log("found user: " + registering_user)
//         if (registering_user) {
//             console.log("indeed a user")
//             context.getUpdate()? 
//                 context.getUpdate().participants[i] = registering_user.toObject() 
//                 : 
//                 context.participants[i] = registering_user.toObject();
//             console.log("documentified")
//         }
//         }
//     }
//   }catch(err){
//   }
// }

// tripSchema.pre("findOneAndUpdate", async function(next) { try{ await fillUserData(this);}catch(err){next(err);} next(); });
// tripSchema.pre("validate", async function(next) { try{ await fillUserData(this);}catch(err){next(err);} next(); } );

// tripSchema.plugin(enforceValidation);

export const Trip = mongoose.model("Trip", tripSchema);
