import express from "express";
import {
  createWorkShop,
  getWorkShop,
  updateWorkShop,
  getAllProfessors,
  getProfessorWorkShops,
  acceptAndPublishWorkShop,
  rejectWorkShop,
  requestEditsForWorkShop, 
  resubmitWorkShop, 
} from "../controllers/workShopController.js";

const router = express.Router();

router.post("/", createWorkShop);
router.get("/:id", getWorkShop);
router.put("/:id", updateWorkShop);
router.post("/professor", getProfessorWorkShops);
router.get("/all/professors", getAllProfessors);
router.put("/:id/publish", acceptAndPublishWorkShop);
router.put("/:id/reject", rejectWorkShop);
router.put("/:id/request-edits", requestEditsForWorkShop);
router.put("/:id/resubmit", resubmitWorkShop);

export default router;
