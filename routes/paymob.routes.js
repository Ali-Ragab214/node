import express from "express";
import {
  createIntentionController,
  paymentWebhookController,
  getPaymentStatusController,
} from "../controllers/paymob.controller.js";
import auth from "../middleware/auth.middleware.js";

const router = express.Router();

// Create payment intention (requires authentication)
router.post("/create-intention", auth, createIntentionController);

// Get payment status (requires authentication)
router.get("/status/:paymentId", auth, getPaymentStatusController);

// Webhook endpoint (no authentication needed - called by Paymob server)
router.post("/webhook", paymentWebhookController);

export default router;
