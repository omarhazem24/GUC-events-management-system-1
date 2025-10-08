import express from "express";
import {
  createConference,
  getAllConferences,
  getConference,
  updateConference,
} from "../controllers/conferenceController.js";

const router = express.Router();

router.post("/", createConference);
router.get("/", getAllConferences);
router.get("/:id", getConference); 
router.put("/:id", updateConference); 

export default router;
