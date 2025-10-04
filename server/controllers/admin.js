import sendVerificationEmail from "../config/email.js";
import { user } from "../models/user.js";

export async function sendEmail(req, res, next) {
  const { email } = req.body;
  const result = await sendVerificationEmail(email);
  return res.status(200).json({ message: result });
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
