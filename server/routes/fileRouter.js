import { Router } from "express";
import { downloadFile, getFileMetadata } from "../controllers/fileController.js";

const router = Router();

router.get("/:fileId/meta", getFileMetadata);
router.get("/:fileId", downloadFile);

export default router;
