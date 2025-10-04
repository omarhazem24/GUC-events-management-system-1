import { Router } from "express";
import { getAllUsers, sendEmail } from "../controllers/admin.js";
import {
  boom,
  fetch,
  login,
  meow,
  register,
  verifyEmail,
} from "../controllers/userAuth.js";

const router = Router();

router.get("/", meow);
router.get("/boom", boom);
router.post("/verify-account", sendEmail);
router.get("/verify/:token", verifyEmail);
router.get("/getAllUsers", getAllUsers);
router.post("/fetch/:id", fetch);
router.post("/register", register);
router.post("/login", login);

export default router;
