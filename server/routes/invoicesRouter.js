import express from "express";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import File from "../models/file.js";
import { uploadsDir } from "../config/upload.js";
import { streamFileToResponse } from "../config/fileService.js";
import buildReceiptPDF from "../recieptutil.js";
import { PaymentInvoice } from "../models/paymentinvoice.js";

const router = express.Router();

router.get("/:id/receipt", async (req, res) => {
  const { id } = req.params;

  try {
    const receiptsDir = path.join(uploadsDir, "receipts");
    const filename = `receipt-${id}.pdf`;
    const absolutePath = path.join(receiptsDir, filename);

    // 1) Check if receipt already exists on disk
    try {
      await fs.promises.access(absolutePath, fs.constants.R_OK);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(filename)}"`);
      return res.sendFile(absolutePath);
    } catch {
      // File doesn't exist, continue to generation
    }

    // 2) Try to generate receipt on-demand
    const invoice = await PaymentInvoice.findById(id).lean();
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    // Generate the PDF (also saves to disk)
    await buildReceiptPDF(invoice);

    // 3) Serve the newly generated file
    try {
      await fs.promises.access(absolutePath, fs.constants.R_OK);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(filename)}"`);
      return res.sendFile(absolutePath);
    } catch (serveErr) {
      console.error("Receipt generated but file not accessible:", serveErr);
      return res.status(500).json({ message: "Failed to serve generated receipt" });
    }
  } catch (err) {
    console.error("Receipt endpoint error:", err);
    return res.status(500).json({ message: "Server error", details: err.message });
  }
});

export default router;