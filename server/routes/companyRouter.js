import express from "express";
import path from "path";
import { UploadCompanyVerificationDocs, GetCompanyDocuments } from "../controllers/companyController.js";
import { createUploader } from "../config/upload.js";

const router = express.Router();

const companyDocsUploader = createUploader({
  resolveDestination: (req, file) => {
    const vendorId = req.params.vendorId || req.body?.vendor_id || "vendor";
    const field = file.fieldname === "tax_card" ? "tax-card" : "logo";
    return path.join("vendors", vendorId, field);
  },
});

router.post(
  "/:vendorId/docs",
  companyDocsUploader.fields([
    { name: "tax_card", maxCount: 1 },
    { name: "logo", maxCount: 1 },
  ]),
  UploadCompanyVerificationDocs
);

router.get("/:vendorId/docs", GetCompanyDocuments);

export default router;
