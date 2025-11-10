import { Router } from "express";
import {
  acceptApplication,
  acceptBoothApplication,
  applyBazaar,
  applyPlatformBooth,
  createBazaar,
  deleteBazaar,
  getAllApplications,
  handleVendorRequest,
  rejectApplication,
  rejectBoothApplication,
  requestVendorParticipation,
  updateBazaar,
  viewApplications,
  viewBazaar,
  viewBazaars,
  viewParticipatingBazaars,
  viewPlatformApplications,
  viewVendorRequests,
  cancelParticipationRequest,
} from "../controllers/bazaarController.js";

import upload from "../config/upload.js";

const router = Router();

router.get("/", viewBazaars);
router.get("/:id", viewBazaar);
router.post("/:id/request", requestVendorParticipation);

router.post("/", createBazaar);
router.put("/:id", updateBazaar);
router.delete("/:id", deleteBazaar);
router.post("/:id/apply", upload.array("ids", 5), applyBazaar);
router.get("/:id/applications", viewApplications);
router.get("/:id/participating", viewParticipatingBazaars);
router.post("/:id/platform/apply", upload.array("ids", 5), applyPlatformBooth);
router.get("/:id/vendors", viewVendorRequests);
router.put("/:bazaarId/vendors/:vendorId", handleVendorRequest);
router.get("/:id/platform/applications", viewPlatformApplications);
router.post("/getAllApplications", getAllApplications);
router.post("/acceptApplication/:id", acceptApplication);
router.post("/rejectApplication/:id", rejectApplication);
router.post("/acceptBoothApplication/:id", acceptBoothApplication);
router.post("/rejectBoothApplication/:id", rejectBoothApplication);
router.delete("/applications/cancel", cancelParticipationRequest);

export default router;
