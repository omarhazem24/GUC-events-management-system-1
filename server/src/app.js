import cors from "cors";
import express from "express";
import morgan from "morgan";

import { boom, fetch, meow, register } from "../controllers/userAuth.js";
import bazaarRouter from "../routes/bazaarRouter.js";
import tripRouter from "../routes/tripRouter.js";

const app = express();
app.use(express.json());
app.use(morgan("dev"));
app.use(cors({ origin: "http://localhost:5173", credentials: false }));

app.use("/bazaars", bazaarRouter);
app.use("/trips",tripRouter);

app.get("/", meow);
app.get("/boom", boom);
app.post("/fetch/:id", fetch);
app.post("/register", register);

export default app;
