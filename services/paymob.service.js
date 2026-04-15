import Payment from "../models/payment.model.js";
import User from "../models/user.model.js";

export const createPaymobIntention = async ({
  amount,
  currency = "EGP",
  customer,
  userId,
}) => {
  const amountInCents = Math.round(Number(amount) * 100);

  const payload = {
    amount: amountInCents,
    currency,
    payment_methods: [Number(process.env.PAYMOB_PAYMENT_METHOD)],
    items: [
      {
        name: "Blog Payment",
        amount: amountInCents,
        description: "Blog subscription",
        quantity: 1,
      },
    ],
    billing_data: {
      first_name: customer?.first_name || "Test",
      last_name: customer?.last_name || "User",
      email: customer?.email || "test@example.com",
      phone_number: customer?.phone_number || "+201000000000",
    },
    special_reference: `BLOG-${Date.now()}`,
    redirection_url: `${process.env.FRONTEND_URL}/payment-result`,
    notification_url: `${process.env.BACKEND_URL}/api/paymob/webhook`,
  };

  const response = await fetch(`${process.env.PAYMOB_BASE_URL}/v1/intention/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${process.env.PAYMOB_SECRET_KEY}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw {
      status: response.status,
      message: "Failed to create Paymob intention",
      details: data,
    };
  }

  // Save payment record
  const payment = new Payment({
    user: userId,
    intentionId: data.id,
    amount: Number(amount),
    currency,
    status: "pending",
    specialReference: payload.special_reference,
    responseData: data,
  });

  await payment.save();

  const checkoutUrl =
    `${process.env.PAYMOB_BASE_URL}/unifiedcheckout/?publicKey=${encodeURIComponent(process.env.PAYMOB_PUBLIC_KEY)}` +
    `&clientSecret=${encodeURIComponent(data.client_secret)}`;

  return {
    intentionId: data.id,
    clientSecret: data.client_secret,
    checkoutUrl,
    paymentId: payment._id,
    raw: data,
  };
};

/**
 * Handle Paymob webhook callback
 */
export const handlePaymentWebhook = async (callbackData) => {
  try {
    if (!callbackData) {
      throw new Error("Callback data is undefined");
    }

    console.log(
      "Processing webhook with data:",
      JSON.stringify(callbackData, null, 2),
    );

    // Extract nested data if it exists (Paymob sends nested structure)
    const paymobData = callbackData.obj || callbackData;

    // Paymob sends different field names, try multiple possibilities
    const orderId =
      callbackData.merchant_order_id ||
      callbackData.order?.merchant_order_id ||
      paymobData.order?.merchant_order_id ||
      callbackData.special_reference ||
      callbackData.order_id;

    const intentionId =
      callbackData.id || callbackData.intention_id || paymobData.id;

    // Check success flag in multiple places
    const isSuccess =
      callbackData.success ||
      paymobData.success ||
      callbackData.confirmed ||
      false;

    console.log(
      `Looking for payment with orderId: ${orderId} or intentionId: ${intentionId}, success: ${isSuccess}`,
    );
    console.log("Success check details:", {
      "callbackData.success": callbackData.success,
      "paymobData.success": paymobData.success,
      "callbackData.confirmed": callbackData.confirmed,
      "Final isSuccess": isSuccess,
    });

    // Find payment by special_reference, intention ID, or special_reference field
    const payment = await Payment.findOne({
      $or: [
        { specialReference: orderId },
        { intentionId: intentionId },
        { specialReference: { $regex: orderId || "", $options: "i" } },
      ],
    });

    if (!payment) {
      console.warn("Payment not found for webhook data:", {
        orderId,
        intentionId,
        callbackData,
      });
      return null;
    }

    console.log(
      `Found payment: ${payment._id}, updating status based on success: ${isSuccess}`,
    );

    // Update payment status based on callback
    if (isSuccess) {
      payment.status = "completed";
      payment.transactionId =
        callbackData.transaction_id || paymobData.id || callbackData.id;
      payment.paymentMethod =
        callbackData.payment_method || paymobData.method || "card";
      payment.responseData = callbackData;

      console.log(`✓ Payment ${payment._id} marked as completed`);

      // Increase user balance
      try {
        const amountInEGP = payment.amount;
        console.log(
          `Attempting to update balance for user ${payment.user} by ${amountInEGP} EGP`,
        );

        const updatedUser = await User.findByIdAndUpdate(
          payment.user,
          { $inc: { balance: amountInEGP } },
          { new: true },
        );

        if (updatedUser) {
          console.log(
            `✓ User ${payment.user} balance increased to ${updatedUser.balance} EGP`,
          );
        } else {
          console.error(`❌ User ${payment.user} not found for balance update`);
        }
      } catch (balanceError) {
        console.error("❌ Error updating user balance:", balanceError.message);
        console.error("Balance Error Details:", balanceError);
      }
    } else {
      payment.status = "failed";
      payment.responseData = callbackData;

      console.log(`✗ Payment ${payment._id} marked as failed`);
    }

    await payment.save();
    return payment;
  } catch (error) {
    console.error("Error handling payment webhook:", error);
    throw error;
  }
};

/**
 * Get payment status
 */
export const getPaymentStatus = async (paymentId) => {
  try {
    const payment = await Payment.findById(paymentId).populate(
      "user",
      "firstName email",
    );

    if (!payment) {
      throw new Error("Payment not found");
    }

    return payment;
  } catch (error) {
    console.error("Error getting payment status:", error);
    throw error;
  }
};
