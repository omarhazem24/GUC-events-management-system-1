import { user } from "../models/user.js"
import { verifying_token } from "../models/verifyingToken.js";

export async function meow(req, res, next) {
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

export async function fetch(req, res, next) {
  try {
    const record = await user.findById(req.params.id);
    console.log(req.params);
    if (!record) {
      res.status(404).json({ message: "No Record Found With That ID." });
    } else {
      res.status(200).json({ message: JSON.stringify(record) });
    }
  } catch (err) {
    next(err);
  }
}

export async function register(req, res, next) {
  try {
    const { email, password, first_name, last_name, reg_id } = req.body;
    await user.create({
      email: email,
      password: password,
      reg_id: reg_id,
      first_name: first_name,
      last_name: last_name,
    });
    res.status(200).json({ message: "Record Created Successfully" });
  } catch (err) {
    next(err);
  }
}
