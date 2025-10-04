import { Router } from "express";
import { boom, fetch, meow, register } from "../controllers/userAuth.js";

const router = Router();

router.get("/", meow);
router.get("/boom", boom);
router.post("/fetch/:id", fetch);
router.post("/register", register);

export default router;
