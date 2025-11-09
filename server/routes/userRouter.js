import { Router } from "express"
import { meow, boom, verifyEmail, fetch, fetchByToken, register, login, logout, getEvents, searchEvents, joinOrLeaveTrip, joinOrLeaveWorkshop,joinOrLeaveGymSession, viewMyRegisteredEvents } from "../controllers/userAuth.js"

const router = Router();

router.get("/", meow);
router.get("/boom", boom);
router.get("/verify/:token", verifyEmail);
router.post("/fetch/:id", fetch);
router.post("/fetchByToken/:token", fetchByToken);
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.post("/events", getEvents);
router.post("/search-events", searchEvents);
router.patch("/joinOrLeaveTrip", joinOrLeaveTrip);
router.patch("/joinOrLeaveWorkshop", joinOrLeaveWorkshop);
router.patch("/joinOrLeaveGymSession", joinOrLeaveGymSession);
router.post("/my-registered-events", viewMyRegisteredEvents);
router.post("/getUserNotifications", getUserNotifications);
router.post("/blockUser", blockUser);

export default router;
