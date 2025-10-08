import cors from "cors";
import express from "express";
import morgan from "morgan";

// import {
//   boom,
//   fetch,
//   fetchByToken,
//   login,
//   logout,
//   meow,
//   register,
//   verifyEmail,
// } from "../controllers/userAuth.js";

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
import adminRouter from "../routes/adminRouter.js";
import userRouter from "../routes/userRouter.js"

import conferenceRoutes from "../routes/conferenceRoutes.js";

const app = express();
app.use(express.json());
app.use(morgan("dev"));
app.use(cors({ origin: "http://localhost:5173", credentials: false }));

app.use("/bazaars", bazaarRouter);
app.use("/trips", tripRouter);
app.use("/gymSessions", gymSessionRouter);
app.use("/admin", adminRouter)
app.use("/user", userRouter);
app.use("/conferences", conferenceRoutes);

app.post("/createWorkShop", createWorkShop);
app.post("/getProfessorWorkShops", getProfessorWorkShops);
app.post("/getAllProfessors", getAllProfessors);
app.post("/updateWorkShop/:id", updateWorkShop);
app.post("/getWorkShop/:id", getWorkShop);

export default app;
