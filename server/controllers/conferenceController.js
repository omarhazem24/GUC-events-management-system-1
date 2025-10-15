import { conference } from "../models/conference.js";
import mongoose from "mongoose";

export async function createConference(req, res, next) {
  try {
    const newConference = await conference.create(req.body);
    res.status(200).json({
      message: "Conference created successfully.",
      conference: newConference,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllConferences(req, res, next) {
  try {
    const conferences = await conference.find();
    res.status(200).json({ conferences });
  } catch (err) {
    next(err);
  }
}

export async function getConference(req, res, next) {
  try {
    const conf = await conference.findById(req.params.id);
    if (!conf) return res.status(404).json({ message: "Conference not found" });
    res.status(200).json({ conference: conf });
  } catch (err) {
    next(err);
  }
}

export async function updateConference(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await conference.findByIdAndUpdate(id, req.body, {
      new: true,
    });

    if (!updated) return res.status(404).json({ message: "Conference not found" });

    res.status(200).json({
      message: "Conference details updated successfully.",
      conference: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteConference(req, res, next) {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid conference ID' });
    }
    
    const obj = await conference.findByIdAndDelete(id);
    
    if (!obj) {
      return res.status(404).json({ error: 'No such conference found' });
    }
    
    res.status(200).json({ 
      message: 'Conference deleted successfully',
      deletedConference: obj 
    });
  } catch (err) {
    next(err);
  }
}
