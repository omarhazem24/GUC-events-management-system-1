import { Router } from "express"
import { sendEmail, setRole, createAdminOrEventOfficeAccount, deleteAdminOrEventOfficeAccount, getAllUsers, getUnverifiedStaff, getSuperUsers } from "../controllers/admin.js"

const router = Router();

router.patch("/setRole", setRole)
router.post("/verify-account", sendEmail);
router.post("/create-superuser", createAdminOrEventOfficeAccount);
router.post("/delete-superuser", deleteAdminOrEventOfficeAccount);
router.get("/getAllUsers", getAllUsers);
router.post("/getSuperUsers", getSuperUsers);
router.get("/getStaff", getUnverifiedStaff);

export default router;