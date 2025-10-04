import cors from "cors";
import express from "express";
import morgan from "morgan";
import { boom, meow } from "../controllers/userAuth.js";

const app = express();
app.use(morgan("dev"));
app.use(cors({ origin: "http://localhost:5000", credentials: false }));

app.get("/", meow);
app.get("/boom", boom);

export default app;
