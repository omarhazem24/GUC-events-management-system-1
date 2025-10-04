import { Router } from "express";
import { boom, meow, verifyEmail } from "../controllers/userAuth.js";
import { sendEmail } from "../controllers/admin.js";

const router = Router();

router.get("/", meow);
router.get("/boom", boom);
router.post("/verify-account", sendEmail)
router.get("/verify/:token", verifyEmail)

export default router;
