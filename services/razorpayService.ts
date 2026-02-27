import { encode } from "base-64";
import { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } from "../env";

/**
 * Creates a Razorpay Order ID securely.
 * Note: In a real production app, this function MUST be called from a secure backend server
 * (like Firebase Cloud Functions or Node.js).
 *
 * Holding the 'RAZORPAY_KEY_SECRET' and generating orders on the client-side app
 * is acceptable only for Test Mode prototype purposes.
 */
export const createRazorpayOrder = async (amountInRupees: number) => {
  try {
    const authHeader =
      "Basic " + encode(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`);

    // Amount must be in paise (smallest currency unit), so multiply by 100
    const amountInPaise = amountInRupees * 100;

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader,
        "User-Agent": "AutoVoyageApp/1.0",
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt: `receipt_autovoyage_${Date.now()}`,
        payment_capture: 1, // Auto-capture payment
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.error?.description || "Failed to create Razorpay Order.",
      );
    }

    const data = await response.json();
    return data.id; // The 'order_id' needed for the SDK
  } catch (error) {
    console.error("Razorpay Order Error:", error);
    throw error;
  }
};
