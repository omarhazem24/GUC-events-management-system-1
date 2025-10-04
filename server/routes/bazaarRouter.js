import { Router } from "express";
import { viewBazaar, viewBazaars, createBazaar, updateBazaar, applyBazaar } from "../controllers/bazaarController";
const router = Router();

router.get("/:name", viewBazaar);
router.post("/:name/apply", applyBazaar);
router.get("/", viewBazaars);
router.post("/", createBazaar);
router.put("/:name", updateBazaar);

export default router;