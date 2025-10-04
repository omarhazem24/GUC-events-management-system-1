import { Router } from "express";
import { getTrip,createTrip,getAllTrips,deleteTrip,updateTrip } from "../controllers/tripController.js";
const router = Router();

router.get("/:id", getTrip);
router.get("/", getAllTrips);
router.post("/", createTrip);
router.patch("/:id", updateTrip);
router.delete("/:id", deleteTrip);

export default router;