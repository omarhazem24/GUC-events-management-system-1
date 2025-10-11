import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { user } from "../models/user.js";
import { verifying_token } from "../models/verifyingToken.js";
import { Bazaar } from "../models/bazaar.js";
import { GymSession } from "../models/gymSessions.js";
import { PlatformApplication } from "../models/platformBooth.js";
import { Trip } from "../models/trips.js";
import { workShop } from "../models/workShop.js";

const JWT_SECRET = process.env.JWT_SECRET;

export async function meow(req, res, next) {
  return res.status(200).json({ message: "ALAHU AKBAR" });
}

export async function boom(req, res, next) {
  return res.status(200).json({ message: "Boom" });
}

export async function verifyEmail(req, res, next) {
  try {
    console.log("pre token " + req.params.token)
    const found = await verifying_token.findOne({ token: req.params.token });
    console.log("found token")
    console.log(found)
    const result = await user.findOneAndUpdate(
      { email: found.email },
      { verified: true }
    );
    console.log("verified")
    await verifying_token.findOneAndDelete({email: found.email})
    console.log("deleted token")
    return res.status(200).json({ message: "Account verified successfully" });
  } catch (err) {
    return res.status(400).json({ error: err });
  }
}

export async function fetch(req, res, next) {
  try {
    const record = await user.findById(req.params.id);
    console.log(req.params);
    if (!record) {
      res.status(404).json({ message: "No Record Found With That ID." });
    } else {
      res.status(200).json({ message: JSON.stringify(record) });
    }
  } catch (err) {
    next(err);
  }
}

export async function fetchByToken(req, res, next) {
  try {
    const record = await user.findOne({ token: req.params.token });
    console.log(req.params);
    if (!record) {
      res.status(404).json({ message: "No Record Found With That Token." });
    } else {
      res.status(200).json({ user: record });
    }
  } catch (err) {
    next(err);
  }
}

export async function register(req, res, next) {
  try {
    const {
      email,
      password,
      first_name,
      last_name,
      reg_id,
      role,
      company_name,
    } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    await user.create({
      email: email,
      password: hashedPassword,
      reg_id: reg_id,
      first_name: first_name,
      last_name: last_name,
      role: role,
      company_name: company_name,
    });
    res.status(200).json({ message: "Record Created Successfully" });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Find the user by email
    const existingUser = await user.findOne({ email });
    if (!existingUser) {
      return res.status(400).json({ message: "Invalid email" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, existingUser.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: existingUser._id, role: existingUser.role },
      JWT_SECRET,
      { expiresIn: "1d" } // token valid for 1 day
    );

    await user.findOneAndUpdate({ email: email }, { token: token });

    // Send token in response
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role,
        first_name: existingUser.first_name,
        last_name: existingUser.last_name,
        reg_id: existingUser.reg_id,
        company_name: existingUser.company_name,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    // Just send a success response (client will remove token)
    await user.findOneAndUpdate({ email: req.body.email }, { token: "" });
    res.status(200).json({ message: "Logout successful" });
  } catch (err) {
    next(err);
  }
}

export async function getEvents(req, res, next){
  try{
      const upcoming = req.body.upcoming === "true";
      const events = upcoming ? await getUpcomingEvents() : await getAllEvents();
      res.status(200).json(events);
  }catch(err){
    next(err)
  }
}

async function getAllEvents(){
  try{
    const events = {
                    "bazaars": await Bazaar.find({}),
                    "gym_sessions": await GymSession.find({}),
                    "platform_booths": await PlatformApplication.find({}),
                    "trips": await Trip.find({}, "-__v -participants.email -participants.password -participants.__v " + 
                            "-participants.verified -participants.state -participants.token -participants.company_name"),
                    "workshops": await workShop.find({}, "-professors.password -__v -attendees.email " + 
                              "-attendees.password -attendees.__v " + "-attendees.verified -attendees.state " +
                              "-attendees.token -attendees.company_name")
                    }
    return events;
  }catch(err){
    return err;
  }
}

async function getUpcomingEvents(){
  try{
    const now = new Date()
    const events = {
                    "bazaars": await Bazaar.find({end_date: {$gte: now}}),
                    "gym_sessions": await GymSession.find({dateTime: {$gte: now}}),
                    "platform_booths": await PlatformApplication.find({end_date: {$gte: now}}),
                    "trips": await Trip.find({endTime: {$gte: now}}, "-__v -participants.email -participants.password -participants.__v " + 
                            "-participants.verified -participants.state -participants.token -participants.company_name"),
                    "workshops": await workShop.find({endDate: {$gte: now}}, "-professors.password -__v -attendees.email " + 
                              "-attendees.password -attendees.__v " + "-attendees.verified -attendees.state " +
                              "-attendees.token -attendees.company_name")
                    }
    return events;
  }catch(err){
    return err;
  }
}

export async function searchEvents(req, res, next){
  try{
    const upcoming = req.body.upcoming === "true";
    const matches = upcoming ? await searchUpcomingEvents(req.body.name, req.body.types) : await searchAllEvents(req.body.name, req.body.types);
    res.status(200).json(matches);
  }catch(err){
    next(err);
  }
}

async function searchAllEvents(name, types){
  try{
      const [first_name, last_name] = name.split(' ');
      let event_name, reg_first_name, reg_last_name;
      if (name === '') {
        event_name = /.*/;
        reg_first_name = /.*/;
        reg_last_name = /.*/;
      } else {
        event_name = new RegExp(name, 'i');        // match full name
        reg_first_name = new RegExp(first_name, 'i');
        reg_last_name = new RegExp(last_name, 'i');
      }
    const matches = {
                      "bazaars": types.includes('bazaars') ? await Bazaar.find({ name: event_name }) : [],
                      "gym_sessions": types.includes('gym_sessions') ? await GymSession.find({}) : [],
                      "platform_booths": types.includes('platform_booths') ? await PlatformApplication.find({ name: event_name }) : [],
                      "trips": types.includes('trips') ? await Trip.find({ name: event_name }, "-__v -participants.email " + 
                            "-participants.password -participants.__v " + "-participants.verified -participants.state " +
                            "-participants.token -participants.company_name") : [],
                      "workshops": types.includes('workshops') ? await workShop.find({
                        $or: [
                              { name: name },
                              {
                                $and: [
                                        { 'professors.first_name': reg_first_name },
                                        { 'professors.last_name': reg_last_name }
                                      ]     
                              }
                            ]}, "-professors.password -__v -attendees.email " + 
                                "-attendees.password -attendees.__v " + "-attendees.verified -attendees.state " +
                                "-attendees.token -attendees.company_name") : []
                    }
    return(matches);
  }catch(err){
    return(err);
  }
}

async function searchUpcomingEvents(name, types){
  try{
      const now = new Date()
      const [first_name, last_name] = name.split(' ');
      let event_name, reg_first_name, reg_last_name;
      if (name === '') {
        event_name = /.*/;
        reg_first_name = /.*/;
        reg_last_name = /.*/;
      } else {
        event_name = new RegExp(name, 'i');        // match full name
        reg_first_name = new RegExp(first_name, 'i');
        reg_last_name = new RegExp(last_name, 'i');
      }
    const matches = {
                      "bazaars": types.includes('bazaars') ? await Bazaar.find({ name: event_name, end_date: {$gte: now }}) : [],
                      "gym_sessions": types.includes('gym_sessions') ? await GymSession.find({dateTime: {$gte: now}}) : [],
                      "platform_booths": types.includes('platform_booths') ? await PlatformApplication.find({ name: event_name, end_date: {$gte: now} }) : [],
                      "trips": types.includes('trips') ? await Trip.find({ name: event_name, endTime: {$gte: now} },
                              "-__v -participants.email " + 
                              "-participants.password -participants.__v " + "-participants.verified -participants.state " +
                              "-participants.token -participants.company_name"
                            ) : [],
                      "workshops": types.includes('workshops') ? await workShop.find({ endDate: {$gte: now},
                        $or: [
                              { name: name },
                              {
                                $and: [
                                        { 'professors.first_name': reg_first_name },
                                        { 'professors.last_name': reg_last_name }
                                      ]     
                              }
                            ]}, "-professors.password -__v -attendees.email " + 
                                "-attendees.password -attendees.__v " + "-attendees.verified -attendees.state " +
                                "-attendees.token -attendees.company_name") : []
                    }
    return(matches);
  }catch(err){
    return(err);
  }
}

export async function joinOrLeaveTrip(req, res, next){
  const { trip_id, action, user_id } = req.body;
  try{
      if(action === "add"){
        const user_to_add = await user.findById({_id: user_id});
        await Trip.findByIdAndUpdate({_id: trip_id}, { $addToSet: { participants: user_to_add } });
        res.status(200).json( {message: "registered for trip successfully"} );
      }else{
        await Trip.findByIdAndUpdate({_id: trip_id}, { $pull: { participants: {_id: user_id } } });
        res.status(200).json( {message: "unregistered for trip successfully"} );
      }
      next()
  }catch(err){
    next(err);
  }
}

export async function joinOrLeaveWorkshop(req, res, next){
  const { workshop_id, action, user_id } = req.body;
  try{
      if(action === "add"){
        const user_to_add = await user.findById({_id: user_id});
        await workShop.findByIdAndUpdate({_id: workshop_id}, { $addToSet: { attendees: user_to_add } });
        res.status(200).json( {message: "registered for workshop successfully"} );
      }else{
        await workShop.findByIdAndUpdate({_id: workshop_id}, { $pull: { attendees: {_id: user_id } } });
        res.status(200).json( {message: "unregistered for workshop successfully"} );
      }
      next()
  }catch(err){
    next(err);
  }
}

export async function viewMyRegisteredEvents(req, res, next){
  try{
      const matches = { "trips": await Trip.find({ "participants._id": req.body.user_id }, "-__v -participants.email " + 
                              "-participants.password -participants.__v " + "-participants.verified -participants.state " +
                              "-participants.token -participants.company_name"),
                        "workshops": await workShop.find({ "attendees._id": req.body.user_id }, "-__v -attendees.email " + 
                              "-attendees.password -attendees.__v " + "-attendees.verified -attendees.state " +
                              "-attendees.token -attendees.company_name")
                      }
      res.status(200).json(matches);
      next();
  }catch(err){
    next(err);
  }
}