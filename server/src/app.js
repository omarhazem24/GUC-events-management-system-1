import cors from "cors";
import express from "express";
import morgan from "morgan";
import { boom, meow, verifyEmail } from "../controllers/userAuth.js";
import { sendEmail } from "../controllers/admin.js";

const app = express();
app.use(morgan("dev"));
app.use(cors({ origin: "http://localhost:5000", credentials: false }));
app.use(express.json())

app.get("/", meow);
app.get("/boom", boom);
app.post("/verify-account", sendEmail)
app.get("/verify/:token", verifyEmail)

export default app;
