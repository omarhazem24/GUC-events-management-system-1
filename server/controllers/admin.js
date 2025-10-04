import sendVerificationEmail from "../config/email.js"

export async function sendEmail(req, res, next) {
    const { email } =  req.body
    const result = await sendVerificationEmail(email)
  return res.status(200).json({ message: result });
}