import dotenv from "dotenv"
import { verifying_token } from "../models/verifyingToken.js";
import nodemailer from "nodemailer"

dotenv.config()

const mailer = nodemailer;

const transporter = mailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.VERIFYING_EMAIL,
    pass: process.env.VERIFYING_EMAIL_PASSWORD,
  },
});

async function sendVerificationEmail(email, token){
    try {
        const info = await transporter.sendMail({
        from: process.env.VERIFYING_EMAIL,
        to: email,
        subject: "Verify Event Management Account", // Subject line
        text: "Please press the following link to verify your account: http://localhost:5173/verify-account/?token=" + token
    });
    return { "success": "Sent verification email successfully" }
  } catch (err) {
    return { "error": "An error occurred while sending verification email, please contact an admin" }
  }
}

export default sendVerificationEmail;