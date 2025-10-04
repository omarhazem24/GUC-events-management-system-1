import { user } from "../models/user.js"
import { verifying_token } from "../models/verifyingToken.js";

export async function meow(req, res, next) {
  await user.create({
    email:"amrbaher2004@gmail.com",
    password:"meowmeow",
    reg_id:"58-8083",
    first_name:"Master",
    last_name: "Oogway"
  })
  return res.status(200).json({ message: "ALAHU AKBAR" });
}

export async function boom(req, res, next) {
  return res.status(200).json({ message: "Boom" });
}

export async function verifyEmail(req, res, next){
  try{
    const found = await verifying_token.findOne({token: req.params.token})
    const result = await user.findOneAndUpdate({email: found.email}, {verified: true})
    return res.status(200).json({ message: "Account verified successfully" })
  }catch(err){
    return res.status(400).json({ error: err})
  }
}
