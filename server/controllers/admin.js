import sendVerificationEmail from "../config/email.js";
import bcrypt from "bcryptjs";
import { user } from "../models/user.js";
import { verifying_token } from "../models/verifyingToken.js";

export async function sendEmail(req, res, next) {
  const { email } = req.body;
  const token = await bcrypt.hash(email, 10);
  console.log("og token: " + token)
  const safe_token = token.replaceAll("/", "");
  await verifying_token.create({email: email, token: safe_token})
  const result = await sendVerificationEmail(email, safe_token);
  return res.status(200).json({ message: result });
}

export async function setRole(req, res, next) {
  const { email, role } = req.body;
  try{
    await user.updateOne({email: email}, {role: role});
    return res.status(200).json({ message: "Role updated successfully" })
  } catch(err) {
    return res.status(400).json({ message: "An error occurred while updating role" })
  }
}

export async function createAdminOrEventOfficeAccount(req, res, next) {
  const { email, password, first_name, role } = req.body;
  try{
    await user.create({
                      email: email, password: password,
                      first_name: first_name, role: role, verified: true
                      });
    return res.status(200).json({ message: "Successfully created new " + role + " account"});
  }catch(err){
    return res.status(400).json({ message: "An error occured creating the new " + role + " account" });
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
