import {
  createPaymobIntention,
  handlePaymentWebhook,
  getPaymentStatus,
} from "../services/paymob.service.js";

export const createIntentionController = async (req, res) => {
  try {
    const { amount, currency, customer } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid amount is required",
      });
    }

    const result = await createPaymobIntention({
      amount,
      currency,
      customer,
      userId: req.user?._id || req.user?.id,
    });

    return res.status(200).json({
      success: true,
      message: "Intention created successfully",
      data: result,
    });
  } catch (error) {
    console.error("Paymob Controller Error:", error);

    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Internal server error",
      error: error.details || error,
    });
  }
};

/**
 * Handle Paymob webhook callback
 */
export const paymentWebhookController = async (req, res) => {
  try {
    // Log everything about the request
    console.log("=== WEBHOOK REQUEST DEBUG ===");
    console.log("Content-Type:", req.headers["content-type"]);
    console.log("Request method:", req.method);
    console.log("Request URL:", req.url);
    console.log("req.body:", req.body);
    console.log("req.body type:", typeof req.body);
    console.log("req.body keys:", req.body ? Object.keys(req.body) : "no keys");
    console.log("=== END DEBUG ===");

    let callbackData = req.body;

    // If body is empty but query params exist, use them
    if (
      (!callbackData || Object.keys(callbackData).length === 0) &&
      req.query &&
      Object.keys(req.query).length > 0
    ) {
      console.log("Using query parameters as callback data");
      callbackData = req.query;
    }

    // If still empty, check if this is a test request
    if (!callbackData || Object.keys(callbackData).length === 0) {
      console.warn(
        "⚠️  Webhook received with no data - this is likely a test request",
      );

      return res.status(200).json({
        success: true,
        message:
          "Webhook endpoint is working - ready to receive Paymob callbacks",
        info: "This is a test response. Send POST data with payment details to process a payment.",
        testFormat: {
          example: {
            id: "pi_test_xxx",
            merchant_order_id: "BLOG-1234567890",
            success: true,
            transaction_id: "txn_123456",
            amount: 1000,
            currency: "EGP",
          },
        },
      });
    }

    console.log(
      "✓ Valid webhook data received:",
      JSON.stringify(callbackData, null, 2),
    );

    const payment = await handlePaymentWebhook(callbackData);

    if (!payment) {
      console.warn("Payment not found in database for this webhook");
      return res.status(404).json({
        success: false,
        message: "Payment record not found",
        debug: {
          receivedData: callbackData,
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
      data: payment,
    });
  } catch (error) {
    console.error("❌ Webhook Error:", error.message);
    console.error("Stack:", error.stack);

    return res.status(500).json({
      success: false,
      message: "Failed to process webhook",
      error: error.message,
    });
  }
};

/**
 * Get payment status
 */
export const getPaymentStatusController = async (req, res) => {
  try {
    const { paymentId } = req.params;

    const payment = await getPaymentStatus(paymentId);

    return res.status(200).json({
      success: true,
      message: "Payment status retrieved successfully",
      data: payment,
    });
  } catch (error) {
    console.error("Get Payment Status Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to get payment status",
      error: error.message,
    });
  }
};
