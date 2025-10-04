import { Router } from "express";
import { boom, meow } from "../controllers/userAuth.js";

const router = Router();

router.get("/", meow);
router.get("/boom", boom);

export default router;
