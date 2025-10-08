import { Router } from "express"
import { sendEmail, setRole, createAdminOrEventOfficeAccount, deleteAdminOrEventOfficeAccount, getAllUsers } from "../controllers/admin.js"

const router = Router();

router.post("/setRole", setRole)
router.post("/verify-account", sendEmail);
router.post("/create-superuser", createAdminOrEventOfficeAccount);
router.post("/delete-superuser", deleteAdminOrEventOfficeAccount);
router.get("/getAllUsers", getAllUsers);

export default router;