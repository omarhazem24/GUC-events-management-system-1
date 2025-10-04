import { Router } from "express";
import {  boom, fetch, meow, register, verifyEmail } from "../controllers/userAuth.js";
import { sendEmail } from "../controllers/admin.js";

const router = Router();

router.get("/", meow);
router.get("/boom", boom);
router.post("/verify-account", sendEmail)
router.get("/verify/:token", verifyEmail)
router.post("/fetch/:id", fetch);
router.post("/register", register);

export default router;
