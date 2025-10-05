import { Router } from "express";
import {
  viewBazaar,
  viewBazaars,
  createBazaar,
  updateBazaar,
  deleteBazaar,
  requestVendorParticipation,
  viewVendorRequests,
  handleVendorRequest,
} from "../controllers/bazaarController.js";

const router = Router();

router.get("/", viewBazaars);
router.get("/:id", viewBazaar);
router.post("/:id/request", requestVendorParticipation);

router.post("/", createBazaar);
router.put("/:id", updateBazaar);
router.delete("/:id", deleteBazaar);
router.get("/:id/vendors", viewVendorRequests);
router.put("/:bazaarId/vendors/:vendorId", handleVendorRequest);

export default router;
