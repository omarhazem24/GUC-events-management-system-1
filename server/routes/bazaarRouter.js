import { Router } from "express";
import { viewBazaar, viewBazaars, createBazaar, updateBazaar, deleteBazaar, applyBazaar, viewApplications, viewParticipatingBazaars, applyPlatformBooth } from "../controllers/bazaarController.js";
const router = Router();

router.get("/:id", viewBazaar);
router.get("/", viewBazaars);
router.post("/", createBazaar);
router.put("/:id", updateBazaar);
router.delete("/:id", deleteBazaar);
router.post("/:id/apply", applyBazaar);
router.get("/:id/applications", viewApplications);
router.get("/:id/participating", viewParticipatingBazaars);
router.post("/:id/platform/apply", applyPlatformBooth);

export default router;