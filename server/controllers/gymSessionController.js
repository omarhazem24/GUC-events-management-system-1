import { GymSession } from "../models/gymSessions.js";
import mongoose from 'mongoose';
import { sendCancellationEmail, sendEditEmail } from "../utility.js";


export async function getAllGymSessions(req,res,next){
    const gymSessions = await GymSession.find({}).sort({createdAt: -1})
    res.status(200).json(gymSessions)
}


export async function getGymSession(req,res,next){
    const { id } = req.params
    if(!mongoose.Types.ObjectId.isValid(id)){
        return res.status(404).json({error: 'No such gym session'})
    }
    const gymSession = await GymSession.findById(id)
    if (!gymSession){
        return res.status(400).json({error:'No such gym session'})
    }
    res.status(200).json(gymSession)
}


export async function createGymSession(req,res,next){
    const {location,dateTime,Duration,type,maxParticipants} = req.body
    try{
        const gymSession = await GymSession.create({location,dateTime,Duration,type,maxParticipants})
        res.status(200).json(gymSession)
    } catch (error){
        res.status(400).json({error: error.message})
    }
}

export async function deleteGymSession(req,res,next){
    const { id } = req.params
    if(!mongoose.Types.ObjectId.isValid(id)){
        return res.status(404).json({error: 'No such gym session'})
    }
    const gymSession = await GymSession.findByIdAndDelete({_id: id})
    if(!gymSession){
        return res.status(404).json({error: 'No such gym session'})
    }
    // notify participants about cancellation
    try{
        const emails = (gymSession.participants || []).map(p => p.email).filter(Boolean);
        if(emails.length > 0){
            await Promise.all(emails.map(email => sendCancellationEmail(email)));
        }
    }catch(err){
        console.error('Error sending cancellation emails:', err);
    }

    res.status(200).json(gymSession)
}


export async function updateGymSession(req,res,next){
    const { id } = req.params
    if(!mongoose.Types.ObjectId.isValid(id)){
        return res.status(404).json({error: 'No such gym session'})
    }
    const gymSession = await GymSession.findOneAndUpdate({_id:id},{
        ...req.body
    }, { new: true })
    if(!gymSession){
        return res.status(400).json({error: 'No such gym session'})
    }

    // notify participants about edits
    try{
        const emails = (gymSession.participants || []).map(p => p.email).filter(Boolean);
        if(emails.length > 0){
            await Promise.all(emails.map(email => sendEditEmail(email)));
        }
    }catch(err){
        console.error('Error sending edit emails:', err);
    }

    res.status(200).json(gymSession)
}
