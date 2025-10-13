import express from "express";
import {
  createConference,
  deleteConference,
  getAllConferences,
  getConference,
  updateConference,
} from "../controllers/conferenceController.js";

const router = express.Router();

router.post("/", createConference);
router.get("/", getAllConferences);
router.get("/:id", getConference); 
router.put("/:id", updateConference);
router.delete("/:id", deleteConference); 

export default router;
