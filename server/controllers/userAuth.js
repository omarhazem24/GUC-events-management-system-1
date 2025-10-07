import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { user } from "../models/user.js";
import { verifying_token } from "../models/verifyingToken.js";

const JWT_SECRET = process.env.JWT_SECRET;

export async function meow(req, res, next) {
  return res.status(200).json({ message: "ALAHU AKBAR" });
}

export async function boom(req, res, next) {
  return res.status(200).json({ message: "Boom" });
}

export async function verifyEmail(req, res, next) {
  try {
    console.log("pre token " + req.params.token)
    const found = await verifying_token.findOne({ token: req.params.token });
    console.log("found token")
    console.log(found)
    const result = await user.findOneAndUpdate(
      { email: found.email },
      { verified: true }
    );
    console.log("verified")
    await verifying_token.findOneAndDelete({email: found.email})
    console.log("deleted token")
    return res.status(200).json({ message: "Account verified successfully" });
  } catch (err) {
    return res.status(400).json({ error: err });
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

export async function fetchByToken(req, res, next) {
  try {
    const record = await user.findOne({ token: req.params.token });
    console.log(req.params);
    if (!record) {
      res.status(404).json({ message: "No Record Found With That Token." });
    } else {
      res.status(200).json({ user: record });
    }
  } catch (err) {
    next(err);
  }
}

export async function register(req, res, next) {
  try {
    const {
      email,
      password,
      first_name,
      last_name,
      reg_id,
      role,
      company_name,
    } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    await user.create({
      email: email,
      password: hashedPassword,
      reg_id: reg_id,
      first_name: first_name,
      last_name: last_name,
      role: role,
      company_name: company_name,
    });
    res.status(200).json({ message: "Record Created Successfully" });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Find the user by email
    const existingUser = await user.findOne({ email });
    if (!existingUser) {
      return res.status(400).json({ message: "Invalid email" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, existingUser.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: existingUser._id, role: existingUser.role },
      JWT_SECRET,
      { expiresIn: "1d" } // token valid for 1 day
    );

    await user.findOneAndUpdate({ email: email }, { token: token });

    // Send token in response
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        email: existingUser.email,
        role: existingUser.role,
        first_name: existingUser.first_name,
        last_name: existingUser.last_name,
        reg_id: existingUser.reg_id,
        company_name: existingUser.company_name,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    // Just send a success response (client will remove token)
    await user.findOneAndUpdate({ email: req.body.email }, { token: "" });
    res.status(200).json({ message: "Logout successful" });
  } catch (err) {
    next(err);
  }
}
