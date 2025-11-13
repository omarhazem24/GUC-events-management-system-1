import express from "express";
import { Router } from "express";
import { UploadCompanyVerificationDocs } from "../controllers/companyController.js";
import upload from "../config/upload.js";

const router = express.Router();

router.post("/:vendorId/docs", upload.fields([
    { name: "tax_card", maxCount: 1 },
    { name: "logo", maxCount: 1 },
  ]),
  UploadCompanyVerificationDocs
);

export default router;