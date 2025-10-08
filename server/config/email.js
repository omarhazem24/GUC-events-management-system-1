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
        text: "Please press the following link to verify your account: http://localhost:5000/user/verify/" + token
    });
    return "Sent verification email successfully"
  } catch (err) {
    console.error("Error while sending verification email", err);
    return err
  }
}

export default sendVerificationEmail;