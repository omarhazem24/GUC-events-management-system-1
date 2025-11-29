import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const mailer = nodemailer;

const transporter = mailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.VERIFYING_EMAIL,
    pass: process.env.VERIFYING_EMAIL_PASSWORD,
  },
});

const transporter2 = mailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const transporter3 = mailer.createTransport({
  service: "gmail",
  secure: true,
  auth: {
    user: process.env.OFFICIAL_EMAIL,
    pass: process.env.OFFICIAL_EMAIL_PASSWORD,
  },
});

export { transporter, transporter2, transporter3 };
