import { Trip } from "../models/trips.js";
import mongoose from 'mongoose';


export async function getAllTrips(req,res,next){
    const trips = await Trip.find({}).sort({createdAt: -1})
    res.status(200).json(trips)
}


export async function getTrip(req,res,next){
    const { id } = req.params
    if(!mongoose.Types.ObjectId.isValid(id)){
        return res.status(404).json({error: 'No such trip'})
    }
    const trip = await Trip.findById(id)
    if (!trip){
        return res.status(400).json({error:'No such trip'})
    }
    res.status(200).json(trip)
}


export async function createTrip(req,res,next){
    const {name,location,price,startTime,endTime,shortDesc,capacity, participants, registrationDeadline} = req.body
    try{
                const trip = await Trip.create({name,location,price,startTime,endTime,shortDesc,capacity, participants, registrationDeadline})
                // notify relevant users about new trip
                try {
                    const { user } = await import("../models/user.js");
                    const { notification } = await import("../models/notifications.js");
                    const recipients = await user.find({ role: { $in: ["Student", "Staff", "TA", "Professor", "Events Office"] } }).lean();
                    const title = `New Trip: ${trip.name || 'Trip'}`;
                    const message = `A new trip (${trip.name || 'Trip'}) was added. Check it out.`;
                    for (const r of recipients) {
                        await notification.findOneAndUpdate(
                            { email: r.email },
                            { $push: { notifications: { title, message, read: false, createdAt: new Date() } } },
                            { upsert: true, new: true }
                        );
                    }
                } catch (notifErr) {
                    console.error('Failed to send trip notifications:', notifErr);
                }
                res.status(200).json(trip)
    } catch (error){
        res.status(400).json({error: error.message})
    }
}

export async function deleteTrip(req,res,next){
    const { id } = req.params
    if(!mongoose.Types.ObjectId.isValid(id)){
        return res.status(404).json({error: 'No such trip'})
    }
    const trip = await Trip.findByIdAndDelete({_id: id})
    if(!trip){
        return res.status(404).json({error: 'No such trip'})
    }
    res.status(200).json(trip)
}


export async function updateTrip(req,res,next){
    const { id } = req.params
    if(!mongoose.Types.ObjectId.isValid(id)){
        return res.status(404).json({error: 'No such trip'})
    }
    const trip = await Trip.findOneAndUpdate({_id:id},{
        ...req.body
    }
    )
        if(!trip){
        return res.status(400).json({error: 'No such trip'})
    }
    res.status(200).json(trip)
}
