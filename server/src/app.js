import cors from "cors";
import express from "express";
import morgan from "morgan";
import bodyParser from "body-parser";

import upload from "../config/upload.js";

import { getAllUsers, sendEmail } from "../controllers/admin.js";
import { boom, meow, verifyEmail } from "../controllers/userAuth.js";
import {
  acceptWorkshop,
  createWorkShop,
  getAllProfessors,
  getAllWorkshops,
  getProfessorWorkShops,
  getWorkShop,
  rejectWorkshop,
  requestWorkshopEdits,
  updateWorkShop,
  deleteWorkshop,
  sendCompletionCertificates
} from "../controllers/workShop.js";

import adminRouter from "../routes/adminRouter.js";
import bazaarRouter from "../routes/bazaarRouter.js";
import conferenceRoutes from "../routes/conferenceRoutes.js";
import courtsRouter from "../routes/courtsRouter.js";
import gymSessionRouter from "../routes/gymSessionRouter.js";
import tripRouter from "../routes/tripRouter.js";
import userRouter from "../routes/userRouter.js";
import paymentRouter from "../routes/paymentRouter.js";
import companyRouter from "../routes/companyRouter.js";
import userPaymentRouter from "../routes/userPaymentRouter.js";
import pollRouter from "../routes/pollRouter.js";
import { attendeesReport, salesReport, nameSuggestions, exportRegistrations, generateEventQr, generateEventQrPdf } from "../controllers/reports.js";
import fileRouter from "../routes/fileRouter.js";
import invoicesRouter from "../routes/invoicesRouter.js";

const app = express();
// ✅ Stripe webhook MUST come before any JSON parsing
app.use('/user-payments/webhook', bodyParser.raw({ type: 'application/json' }));

app.use(express.json());
app.use(morgan("dev"));
app.use(cors({ origin: "http://localhost:5173", credentials: false }));

// --- ROUTES --- //
app.use("/bazaars", bazaarRouter);
app.use("/trips", tripRouter);
app.use("/gymSessions", gymSessionRouter);
app.use("/conferences", conferenceRoutes);
app.use("/admin", adminRouter);
app.use("/user", userRouter);
app.use("/user-payments", userPaymentRouter);
app.use("/polls", pollRouter);

// Base test routes
app.get("/", meow);
app.get("/boom", boom);

// --- ADMIN --- //
app.post("/verify-account", sendEmail);
app.get("/verify/:token", verifyEmail);
app.get("/admin/getAllUsers", getAllUsers);

// --- WORKSHOPS --- //
app.use("/courts", courtsRouter);

app.post("/createWorkShop", createWorkShop);
app.post("/getProfessorWorkShops", getProfessorWorkShops);
app.post("/getAllProfessors", getAllProfessors);
app.post("/updateWorkShop/:id", updateWorkShop);
app.post("/getWorkShop/:id", getWorkShop);
app.post("/getAllWorkshops", getAllWorkshops);
app.post("/acceptWorkshop/:id", acceptWorkshop);
app.post("/rejectWorkshop/:id", rejectWorkshop);
app.post("/requestWorkshopEdits/:id", requestWorkshopEdits);
app.delete("/workShops/:id", deleteWorkshop);
app.post("/send-workshop-certificates", sendCompletionCertificates);

// --- PAYMENTS --- //
app.use("/payments", paymentRouter);

// --- COMPANY --- //
app.use("/company", companyRouter);
// Reporting endpoints used by the client UI
app.get("/reports/attendees", attendeesReport);
app.get("/reports/sales", salesReport);
// name suggestions for client-side autocomplete
app.get("/user/name-suggestions", nameSuggestions);
// Export registrations Excel
app.get("/reports/export-registrations", exportRegistrations);
// QR code for visitor registration (png)
app.get("/reports/qr", generateEventQr);
// QR code wrapped in PDF
app.get("/reports/qr-pdf", generateEventQrPdf);

app.use("/api/invoices", invoicesRouter);

//multer setup for file uploads
//moved to upload.js

app.post("/upload", upload.single("file"), (req, res) => {
  console.log(req.body);
  console.log(req.file);
  res.json({ filePath: req.file.path });
});

app.use("/files", fileRouter);

// Error-handling middleware (must be last)
app.use((err, req, res, next) => {
  // Handle Mongoose validation errors
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      error: "Validation failed",
      details: messages,
    });
  }

  // Handle cast errors (invalid ObjectId, etc.)
  if (err.name === "CastError") {
    return res.status(400).json({
      error: "Invalid ID format",
    });
  }

  // Generic fallback for other unexpected errors
  console.error(err);
  res.status(500).json({
    error: "Internal Server Error",
  });
});

export default app;
