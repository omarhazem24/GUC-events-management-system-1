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

const app = express();
app.use(express.json());
app.use(morgan("dev"));
app.use(cors({ origin: "http://localhost:5173", credentials: false }));

app.use("/bazaars", bazaarRouter);
app.use("/trips", tripRouter);
app.use("/gymSessions", gymSessionRouter);
app.use("/conferences", conferenceRoutes);
app.use(express.json());

app.get("/", meow);
app.get("/boom", boom);
app.post("/verify-account", sendEmail);
app.get("/verify/:token", verifyEmail);
app.get("/getAllUsers", getAllUsers);
app.post("/createWorkShop", createWorkShop);
app.post("/getProfessorWorkShops", getProfessorWorkShops);
app.post("/getAllProfessors", getAllProfessors);
app.post("/updateWorkShop/:id", updateWorkShop);
app.post("/getWorkShop/:id", getWorkShop);

app.get("/", meow);
app.get("/boom", boom);
app.post("/fetch/:id", fetch);
app.post("/fetchByToken/:token", fetchByToken);
app.post("/register", register);
app.post("/login", login);
app.post("/logout", logout);

export default app;
