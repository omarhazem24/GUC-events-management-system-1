import { Router } from "express"
import { meow, boom, verifyEmail, fetch, fetchByToken, register, login, logout, getEvents, searchEvents } from "../controllers/userAuth.js"

const router = Router();

router.get("/", meow);
router.get("/boom", boom);
router.get("/verify/:token", verifyEmail);
router.post("/fetch/:id", fetch);
router.post("/fetchByToken/:token", fetchByToken);
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/events", getEvents)
router.post("/search-events", searchEvents)

export default router;