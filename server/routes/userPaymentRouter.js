import { Router } from "express";
import { payWithStripe, payWithWallet, refundEventPayment, webhookHandler } from "../controllers/payments.js";
import bodyParser from "body-parser";
const router = Router();

router.post("/stripe", payWithStripe);
router.post("/wallet", payWithWallet);
router.post("/refund", refundEventPayment);
router.post("/webhook", webhookHandler);

export default router;