import { user } from "../models/user.js";
import { workShop } from "../models/workShop.js";

export async function createWorkShop(req, res, next) {
  try {
    const professors = req.body.professors;

    if (!professors || professors.length === 0) {
      return res.status(400).json({ message: "At least one professor is required." });
    }

  
    const emails = professors.map((p) => p.email);
    const validProfessors = await user.find({
      email: { $in: emails },
      role: "Professor",
    });

    if (validProfessors.length !== professors.length) {
      return res.status(403).json({
        message: "Workshop creation rejected: all creators must be Professors.",
      });
    }

    
    const obj = await workShop.create({
      ...req.body,
      status: "Pending",
    });

    res.status(201).json({
      message: "Workshop created successfully and is pending Events Office approval.",
      workShop: obj,
    });
  } catch (err) {
    next(err);
  }
}

export async function getWorkShop(req, res, next) {
  try {
    const obj = await workShop.findById(req.params.id);
    if (!obj) return res.status(404).json({ message: "Workshop not found" });
    res.status(200).json({ workShop: obj });
  } catch (err) {
    next(err);
  }
}

export async function updateWorkShop(req, res, next) {
  try {
    const { id } = req.params;
    const obj = await workShop.findOneAndUpdate({ _id: id }, req.body, { new: true });
    if (!obj) return res.status(404).json({ message: "Workshop not found" });
    res.status(200).json({ workShop: obj });
  } catch (err) {
    next(err);
  }
}

export async function getAllProfessors(req, res, next) {
  try {
    const records = await user.find({ role: "Professor" });
    return res.status(200).json({ professors: records });
  } catch (err) {
    next(err);
  }
}

export async function getProfessorWorkShops(req, res, next) {
  try {
    const records = await workShop.find({ "professors.email": req.body.email });
    res.status(200).json({ workShops: records });
  } catch (err) {
    next(err);
  }
}

export async function acceptAndPublishWorkShop(req, res, next) {
  try {
    const { id } = req.params;

    const workshop = await workShop.findById(id);
    if (!workshop) return res.status(404).json({ message: "Workshop not found" });

    workshop.status = "Published";
    await workshop.save();

    res.status(200).json({
      message: "Workshop has been accepted and published by Events Office.",
      workShop: workshop,
    });
  } catch (err) {
    next(err);
  }
}

export async function requestEditsForWorkShop(req, res, next) {
  try {
    const { id } = req.params;
    const { message } = req.body; 

    const workshop = await workShop.findById(id);
    if (!workshop) {
      return res.status(404).json({ message: "Workshop not found" });
    }

    workshop.status = "Needs Edits";
    workshop.editRequest = message || "Please review and edit your workshop details.";
    await workshop.save();

    res.status(200).json({
      message: "Edit request sent to professor successfully.",
      workShop: workshop,
    });
  } catch (err) {
    next(err);
  }
}

export async function rejectWorkShop(req, res, next) {
  try {
    const { id } = req.params;

    const workshop = await workShop.findById(id);
    if (!workshop) return res.status(404).json({ message: "Workshop not found" });

    workshop.status = "Rejected";
    await workshop.save();

    res.status(200).json({
      message: "Workshop has been rejected by Events Office.",
      workShop: workshop,
    });
  } catch (err) {
    next(err);
  }
}
