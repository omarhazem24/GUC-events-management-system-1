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
                // notify users about new gym session
                try {
                    const { user } = await import("../models/user.js");
                    const { notification } = await import("../models/notifications.js");
                    const recipients = await user.find({ role: { $in: ["Student", "Staff", "TA", "Professor", "Events Office"] } }).lean();
                    const title = `New Gym Session: ${gymSession.location || 'Gym Session'}`;
                    const message = `A new gym session (${gymSession.location || 'Gym Session'}) was added. Check it out.`;
                    for (const r of recipients) {
                        await notification.findOneAndUpdate(
                            { email: r.email },
                            { $push: { notifications: { title, message, read: false, createdAt: new Date() } } },
                            { upsert: true, new: true }
                        );
                    }
                } catch (notifErr) {
                    console.error('Failed to send gym session notifications:', notifErr);
                }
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
