import { Router } from "express";
import {
  getAllPolls,
  getPoll,
  getActivePolls,
  createPoll,
  voteOnPoll,
  closePoll,
  getPendingBoothApplications
} from "../controllers/pollController.js";

const router = Router();

router.get("/", getAllPolls);
router.get("/active", getActivePolls);
router.get("/pending-applications", getPendingBoothApplications);
router.get("/:id", getPoll);
router.post("/", createPoll);
router.post("/vote", voteOnPoll);
router.post("/:id/close", closePoll);

export default router;

