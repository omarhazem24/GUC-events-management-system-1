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
