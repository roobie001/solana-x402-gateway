import { Connection, PublicKey, clusterApiUrl } from "@solana/web3.js";

const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
const usedSignatures = new Set<string>();
const MIN_LAMPORTS = 100000; // 0.001 SOL

export async function verifyPayment(txSignature: string): Promise<boolean> {
  try {
    if (usedSignatures.has(txSignature)) {
      console.log(`Replay attack detected: ${txSignature}`);
      return false;
    }

    const recipientWallet = process.env.RECIPIENT_WALLET;
    if (!recipientWallet) {
      console.error("RECIPIENT_WALLET not configured");
      return false;
    }

    // getParsedTransaction is key — avoids VersionedMessage type issues
    const txDetails = await connection.getParsedTransaction(txSignature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });

    if (!txDetails || !txDetails.meta) {
      console.log(`Transaction not found: ${txSignature}`);
      return false;
    }

    if (txDetails.meta.err) {
      console.log(`Transaction failed: ${txSignature}`);
      return false;
    }

    // ParsedMessage.accountKeys is a ParsedMessageAccount[]
    const accounts = txDetails.transaction.message.accountKeys;
    const preBalances = txDetails.meta.preBalances;
    const postBalances = txDetails.meta.postBalances;

    let paymentFound = false;

    for (let i = 0; i < accounts.length; i++) {
      if (accounts[i].pubkey.toBase58() === recipientWallet) {
        const received = postBalances[i] - preBalances[i];
        if (received >= MIN_LAMPORTS) {
          paymentFound = true;
          break;
        }
      }
    }

    if (!paymentFound) {
      console.log(`No valid payment found to ${recipientWallet}`);
      return false;
    }

    usedSignatures.add(txSignature);
    console.log(`✅ Payment verified: ${txSignature}`);
    return true;
  } catch (error) {
    console.error(`Verification error: ${error}`);
    return false;
  }
}
