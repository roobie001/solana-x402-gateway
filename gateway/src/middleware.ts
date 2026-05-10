import { Request, Response, NextFunction } from "express";
import { verifyPayment } from "./verify";

const PAYMENT_AMOUNT = "0.001";
const PAYMENT_TOKEN = "SOL";
const PAYMENT_NETWORK = "devnet";

/**
 * X-402 Payment middleware
 * Intercepts requests and enforces payment verification
 * - If no X-Payment-Tx header: return 402 with payment details
 * - If X-Payment-Tx present: verify the transaction and allow or deny
 */
export async function x402Middleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const paymentTx = req.headers["x-payment-tx"] as string | undefined;
  const recipientWallet = process.env.RECIPIENT_WALLET;

  if (!recipientWallet) {
    console.error("RECIPIENT_WALLET environment variable not set");
    res.status(500).json({ error: "Server configuration error" });
    return;
  }

  // Check if payment header is present
  if (!paymentTx) {
    console.log("Payment required - no tx signature provided");
    res.status(402).json({
      error: "Payment required",
      amount: PAYMENT_AMOUNT,
      token: PAYMENT_TOKEN,
      network: PAYMENT_NETWORK,
      recipient: recipientWallet,
    });
    return;
  }

  // Verify the payment
  const isValid = await verifyPayment(paymentTx);

  if (!isValid) {
    console.log(`Invalid payment attempt with tx: ${paymentTx}`);
    res.status(402).json({
      error: "Invalid or already used payment",
      amount: PAYMENT_AMOUNT,
      token: PAYMENT_TOKEN,
      network: PAYMENT_NETWORK,
      recipient: recipientWallet,
    });
    return;
  }

  // Payment verified - allow request to proceed
  console.log(`Payment verified, allowing request to proceed`);
  next();
}
