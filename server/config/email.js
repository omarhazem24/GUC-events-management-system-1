import dotenv from "dotenv"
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

export default transporter;