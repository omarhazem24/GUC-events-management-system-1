import cors from "cors";
import express from "express";
import morgan from "morgan";
import { boom, fetch, meow, register } from "../controllers/userAuth.js";

const app = express();
app.use(express.json());
app.use(morgan("dev"));
app.use(cors({ origin: "http://localhost:5000", credentials: false }));

app.get("/", meow);
app.get("/boom", boom);
app.post("/fetch/:id", fetch);
app.post("/register", register);

export default app;
