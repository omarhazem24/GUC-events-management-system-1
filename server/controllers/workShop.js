import { user } from "../models/user.js";
import { workShop } from "../models/workShop.js";

export async function createWorkShop(req, res, next) {
  try {
    const obj = await workShop.create(req.body);
    res.status(201).json({ workShop: obj });
  } catch (err) {
    next(err);
  }
}

export async function getWorkShop(req, res, next) {
  try {
    const obj = await workShop.findById(req.params.id);
    res.status(201).json({ workShop: obj });
  } catch (err) {
    next(err);
  }
}

export async function updateWorkShop(req, res, next) {
  try {
    const { id } = req.params;
    const obj = await workShop.findOneAndUpdate({ _id: id }, req.body);
    res.status(201).json({ workShop: obj });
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
    console.log(records);
    res.status(201).json({ workShop: records });
  } catch (err) {
    next(err);
  }
}
