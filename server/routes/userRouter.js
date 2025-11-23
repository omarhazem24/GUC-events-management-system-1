import { Router } from "express";
import {
  addToFavList,
  applyLoyaltyProgram,
  approveLoyaltyProgram,
  archiveEvent,
  blockUser,
  boom,
  cancellationEmail,
  cancelLoyaltyProgramApplication,
  fetch,
  fetchByToken,
  getFavEvents,
  getUserNotifications,
  joinOrLeaveGymSession,
  joinOrLeaveTrip,
  joinOrLeaveWorkshop,
  login,
  logout,
  meow,
  rateEvent,
  register,
  rejectLoyaltyProgram,
  updateEmail,
  createNotification,
  verifyEmail,
  viewMyRegisteredEvents,
  postComment,
  viewWallet,
  getAllEvents
} from "../controllers/userAuth.js";

const router = Router();

router.get("/", meow);
router.get("/boom", boom);
router.get("/verify/:token", verifyEmail);
router.post("/fetch/:id", fetch);
router.post("/fetchByToken/:token", fetchByToken);
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.patch("/joinOrLeaveTrip", joinOrLeaveTrip);
router.patch("/joinOrLeaveWorkshop", joinOrLeaveWorkshop);
router.patch("/joinOrLeaveGymSession", joinOrLeaveGymSession);
router.post("/my-registered-events", viewMyRegisteredEvents);
router.post("/notify-cancel", cancellationEmail);
router.patch("/update-email", updateEmail);
router.post("/getUserNotifications", getUserNotifications);
router.post("/create-notification", createNotification);
router.post("/blockUser", blockUser);
router.post("/archive-event", archiveEvent);
router.post("/apply-loyalty-program", applyLoyaltyProgram);
router.post("/approve-loyalty-program", approveLoyaltyProgram);
router.post("/reject-loyalty-program", rejectLoyaltyProgram);
router.post("/cancel-loyalty-program", cancelLoyaltyProgramApplication);
router.post("/rateEvent", rateEvent);
router.post("/add-to-fav", addToFavList);
router.post("/get-fav-events", getFavEvents);
router.post("/post-comment", postComment);
router.post("/wallet", viewWallet);
router.get("/all-events", getAllEvents);

export default router;
