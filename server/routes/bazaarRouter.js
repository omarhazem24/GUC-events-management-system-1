import { Router } from "express";
import { viewBazaar, viewBazaars, createBazaar, updateBazaar, deleteBazaar } from "../controllers/bazaarController.js";
const router = Router();

router.get("/:id", viewBazaar);
router.get("/", viewBazaars);
router.post("/", createBazaar);
router.put("/:id", updateBazaar);
router.delete("/:id", deleteBazaar);

export default router;