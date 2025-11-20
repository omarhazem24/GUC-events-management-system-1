import { Router } from "express";
import { payWithStripe, payWithWallet, refundEventPayment } from "../controllers/payments";
const router = Router();

router.post("/stripe", payWithStripe);
router.post("/wallet", payWithWallet);
router.post("/refund", refundEventPayment);

export default router;