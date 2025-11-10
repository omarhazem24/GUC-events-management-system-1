import { transporter , transporter2, transporter3 } from "./config/email.js";
import dotenv from "dotenv"
import bcrypt from "bcryptjs";
import { verifying_token } from "./models/verifyingToken.js";

async function sendVerificationEmail(email){
    try {
        const token = await bcrypt.hash(email, 10);
        const safe_token = token.replaceAll("/", "").replaceAll(".", "");
        await verifying_token.create({email: email, token: safe_token});

        await transporter.sendMail({
            from: process.env.VERIFYING_EMAIL,
            to: email,
            subject: "Verify GUC Event Management Account",
            text: "Please press the following link to verify your account: http://localhost:5173/verify-account/?token=" + safe_token
        });
    return { "success": "Sent verification email successfully" }
  } catch (err) {
    return { message : "An error occurred while sending verification email, please contact an admin" }
  }
}

async function sendCancellationEmail(email){
    try {
      await transporter2.sendMail({
            from: process.env.EMAIL,
            to: email,
            subject: "Gym Session Cancellation",
            text: "A gym session you signed up for has been canceled."
        });
    } catch (err) {
        return { message : "An error occurred while sending cancellation email, please contact an admin" }
    }
}

async function sendEditEmail(email){
    try {
      await transporter2.sendMail({
            from: process.env.EMAIL,
            to: email,
            subject: "Gym Session Update",
            text: "A gym session you signed up for has been updated."
        });
    } catch (err) {
        return { message : "An error occurred while sending update email, please contact an admin" }
    }
}

async function sendNotificationEmail(email){
    try {
        await transporter3.sendMail({
            from: process.env.OFFICIAL_EMAIL,
            to: email,
            subject: "Participation Request Reviewed",
            text: "Your participation request for a bazaar or booth has been reviewed. Please check your account for more details."
        });
    } catch (err) {
        return { message : "An error occurred while sending notification email, please contact an admin" }
    }
}

export { sendVerificationEmail, sendCancellationEmail, sendEditEmail, sendNotificationEmail };
export default { sendVerificationEmail, sendCancellationEmail, sendEditEmail, sendNotificationEmail };