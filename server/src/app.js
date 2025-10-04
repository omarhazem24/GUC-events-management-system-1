import cors from "cors";
import express from "express";
import morgan from "morgan";

import { boom, fetch, meow, register, verifyEmail } from "../controllers/userAuth.js";
import { sendEmail } from "../controllers/admin.js";
import bazaarRouter from "../routes/bazaarRouter.js";
import tripRouter from "../routes/tripRouter.js";
import gymSessionRouter from "../routes/gymSessionRouter.js"

const app = express();
app.use(express.json());
app.use(morgan("dev"));
app.use(cors({ origin: "http://localhost:5173", credentials: false }));

app.use("/bazaars", bazaarRouter);
app.use("/trips",tripRouter);
app.use("/gymSessions",gymSessionRouter)
app.use(express.json())

app.get("/", meow);
app.get("/boom", boom);
app.post("/verify-account", sendEmail)
app.get("/verify/:token", verifyEmail)

app.get("/", meow);
app.get("/boom", boom);
app.post("/fetch/:id", fetch);
app.post("/register", register);

export default app;
