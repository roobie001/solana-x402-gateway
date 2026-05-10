import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { x402Middleware } from "./middleware";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

/**
 * Free endpoint - no payment required
 */
app.get("/free", (req: Request, res: Response) => {
  res.json({
    message: "This is free data - no payment required",
    data: {
      timestamp: new Date().toISOString(),
      endpoint: "/free",
      status: "accessible",
    },
  });
});

/**
 * Protected endpoint - requires x402 payment
 * Flow:
 * 1. Client calls without X-Payment-Tx -> gets 402 with payment details
 * 2. Client pays on Solana devnet
 * 3. Client retries with X-Payment-Tx header
 * 4. If valid -> returns data
 */
app.get("/api/data", x402Middleware, async (req: Request, res: Response) => {
  try {
    const response = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=solana,bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true",
    );
    const prices = await response.json();
    res.json({
      message: "Access granted - payment verified!",
      note: "Live market data unlocked by your Solana payment",
      data: prices,
    });
  } catch (err) {
    res.json({
      message: "Access granted - payment verified!",
      note: "Premium data unlocked by your Solana payment",
      data: {
        timestamp: new Date().toISOString(),
        status: "premium",
        secret: "This is premium data only available after payment",
      },
    });
  }
});

// Health check
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// Start server
app.listen(PORT, () => {
  console.log(`x402 Gateway running on port ${PORT}`);
  console.log(`Free endpoint: http://localhost:${PORT}/free`);
  console.log(`Protected endpoint: http://localhost:${PORT}/api/data`);
  console.log(`Recipient wallet: ${process.env.RECIPIENT_WALLET}`);
});

export default app;
