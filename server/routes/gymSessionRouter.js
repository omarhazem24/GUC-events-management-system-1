import { Router } from "express";
import { getAllGymSessions,getGymSession,createGymSession,updateGymSession,deleteGymSession } from "../controllers/gymSessionController.js";
const router = Router();

router.get("/:id", getGymSession);
router.get("/", getAllGymSessions);
router.post("/", createGymSession);
router.patch("/:id", updateGymSession);
router.delete("/:id", deleteGymSession);

export default router;