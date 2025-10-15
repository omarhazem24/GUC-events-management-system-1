import sendVerificationEmail from "../config/email.js";
import bcrypt from "bcryptjs";
import { user } from "../models/user.js";
import { verifying_token } from "../models/verifyingToken.js";

export async function sendEmail(req, res, next) {
  const { email } = req.body;
  const token = await bcrypt.hash(email, 10);
  const safe_token = token.replaceAll("/", "").replaceAll(".", "");
  await verifying_token.create({email: email, token: safe_token})
  const result = await sendVerificationEmail(email, safe_token);
  result.success ? res.status(200).json(result) : res.status(400).json({ message: result })
  next();
}

export async function setRole(req, res, next) {
  const { email, role } = req.body;
  try{
    await user.updateOne({email: email}, {role: role});
    return res.status(200).json({ message: "Role updated successfully" })
  } catch(err) {
    res.status(400).json({ message: "An error occurred while updating role" })
    next();
  }
}

export async function createAdminOrEventOfficeAccount(req, res, next) {
  const { email, password, first_name, last_name, role } = req.body;
  try{
    const super_user = await user.create({
                      email: email, password: password,
                      first_name: first_name, last_name: last_name, role: role, verified: true
                      });
    res.status(200).json({ user : super_user });
    next();
  }catch(err){
    res.status(400).json({ message: "An error occured creating the new " + role + " account" });
    next(err);
  }
}

export async function deleteAdminOrEventOfficeAccount(req, res, next) {
  const { email } = req.body;
  try{
    await user.deleteOne({email: email});
    return res.status(200).json({ message: "Account deleted successfully"});
  }catch(err){
    return res.status(200).json({ message: "Error deleting account"});
  }
}

export async function getAllUsers(req, res, next) {
  try {
    // Fetch all users from the database
    const records = await user.find({}, "-password"); // exclude password

    res.status(200).json({ users: records });
  } catch (err) {
    next(err);
  }
}

export async function getSuperUsers(req, res, next) {
  const { email } = req.body;
  try {
    const records = await user.find({ $and: [ { email: { $ne: email } }, { role: { $in: ["Events Office", "Admin"] } } ] }, "-password"); // exclude password
    res.status(200).json({ users: records });
  } catch (err) {
    next(err);
  }
}

export async function getUnverifiedStaff(req, res, next) {
  try {
    const records = await user.find({ email:  /@guc\.edu\.eg$/i,   verified: false } , "-password");
    res.status(200).json({ users: records });
  } catch (err) {
    next(err);
  }
}
