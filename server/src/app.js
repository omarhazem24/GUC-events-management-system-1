import cors from "cors";
import express from "express";
import morgan from "morgan";

import { getAllUsers, sendEmail } from "../controllers/admin.js";
import {
  boom,
  fetch,
  fetchByToken,
  login,
  logout,
  meow,
  register,
  verifyEmail,
} from "../controllers/userAuth.js";
import {
  createWorkShop,
  getAllProfessors,
  getProfessorWorkShops,
  getWorkShop,
  updateWorkShop,
} from "../controllers/workShop.js";

import bazaarRouter from "../routes/bazaarRouter.js";
import gymSessionRouter from "../routes/gymSessionRouter.js";
import tripRouter from "../routes/tripRouter.js";
import conferenceRoutes from "../routes/conferenceRoutes.js";
import adminRouter from "../routes/adminRouter.js";
import userRouter from "../routes/userRouter.js";
import courtsRouter from "../routes/courtsRouter.js";

const app = express();
app.use(express.json());
app.use(morgan("dev"));
app.use(cors({ origin: "http://localhost:5173", credentials: false }));

// --- ROUTES --- //
app.use("/bazaars", bazaarRouter);
app.use("/trips", tripRouter);
app.use("/gymSessions", gymSessionRouter);
app.use("/conferences", conferenceRoutes);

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

// --- USER --- //
app.post("/user/fetch/:id", fetch);
app.post("/user/fetchByToken/:token", fetchByToken);
app.post("/user/register", register);
app.post("/user/login", login);
app.post("/user/logout", logout);

export default app;
