"use client";

import { useState } from "react";

const GATEWAY_URL = "http://localhost:3001";
const RECIPIENT_WALLET = "9B5X5wUohEapLccyjjSJpSK8gq4ZjVKbAV2hh2ygj7j";

export default function Home() {
  const [freeResponse, setFreeResponse] = useState<any>(null);
  const [paidResponse, setPaidResponse] = useState<any>(null);
  const [blockedResponse, setBlockedResponse] = useState<any>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [apiUrl, setApiUrl] = useState(
    "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd",
  );
  const [showFree, setShowFree] = useState(false);
  const [showBlocked, setShowBlocked] = useState(false);
  const [showPaid, setShowPaid] = useState(false);

  const connectWallet = async () => {
    try {
      const { solana } = window as any;
      if (!solana?.isPhantom) {
        alert("Please install Phantom wallet from phantom.app");
        return;
      }
      const response = await solana.connect();
      setWalletAddress(response.publicKey.toString());
    } catch (err) {
      console.error(err);
    }
  };

  const callFree = async () => {
    setLoading("free");
    setShowFree(true);
    try {
      const res = await fetch(`${GATEWAY_URL}/free`);
      const data = await res.json();
      setFreeResponse({ status: res.status, data });
    } catch (err) {
      setFreeResponse({ error: "Failed to reach gateway" });
    }
    setLoading(null);
  };

  const callBlocked = async () => {
    setLoading("blocked");
    setShowBlocked(true);
    try {
      const res = await fetch(`${GATEWAY_URL}/api/data`);
      const data = await res.json();
      setBlockedResponse({ status: res.status, data });
    } catch (err) {
      setBlockedResponse({ error: "Failed to reach gateway" });
    }
    setLoading(null);
  };

  const payAndCall = async () => {
    try {
      const { solana } = window as any;
      if (!solana?.isPhantom) {
        alert("Please install Phantom wallet");
        return;
      }
      if (!walletAddress) {
        alert("Connect your wallet first");
        return;
      }
      setLoading("pay");
      setShowPaid(true);

      const {
        Connection,
        PublicKey,
        Transaction,
        SystemProgram,
        LAMPORTS_PER_SOL,
        clusterApiUrl,
      } = await import("@solana/web3.js");

      const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
      const fromPubkey = new PublicKey(walletAddress);
      const toPubkey = new PublicKey(RECIPIENT_WALLET);

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey,
          toPubkey,
          lamports: 0.001 * LAMPORTS_PER_SOL,
        }),
      );

      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = fromPubkey;

      const signed = await solana.signAndSendTransaction(transaction);
      const signature = signed.signature;
      await connection.confirmTransaction(signature, "confirmed");

      const res = await fetch(`${GATEWAY_URL}/api/data`, {
        headers: { "X-Payment-Tx": signature },
      });
      const data = await res.json();
      setPaidResponse({ status: res.status, signature, data });
    } catch (err: any) {
      setPaidResponse({ error: err.message });
    }
    setLoading(null);
  };

  const card = {
    background: "#111",
    border: "1px solid #222",
    borderRadius: 12,
    padding: 24,
    display: "flex",
    flexDirection: "column" as const,
    gap: 12,
  };

  const btn = (color: string, textColor = "#fff") => ({
    width: "100%",
    background: color,
    color: textColor,
    border: "none",
    borderRadius: 8,
    padding: "12px",
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "monospace",
    fontSize: 13,
  });

  const responseBox = (color: string) => ({
    background: "#0a0a0a",
    border: `1px solid ${color}33`,
    borderRadius: 8,
    padding: 12,
    fontSize: 11,
    color,
    maxHeight: 200,
    overflowY: "auto" as const,
    whiteSpace: "pre-wrap" as const,
    wordBreak: "break-all" as const,
  });

  return (
    <main
      style={{
        background: "#0a0a0a",
        minHeight: "100vh",
        color: "#fff",
        fontFamily: "monospace",
        padding: "32px 24px",
      }}
    >
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 32,
          }}
        >
          <div>
            <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0 }}>
              <span style={{ color: "#9945FF" }}>x402</span> Gateway
            </h1>
            <p style={{ color: "#aaa", margin: "6px 0 0", fontSize: 13 }}>
              Pay-per-call APIs on Solana. No subscriptions. Just on-chain.
            </p>
          </div>
          <button
            onClick={connectWallet}
            style={btn(
              walletAddress ? "#14F195" : "#9945FF",
              walletAddress ? "#000" : "#fff",
            )}
          >
            {walletAddress
              ? `✅ ${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
              : "Connect Phantom"}
          </button>
        </div>

        {/* API URL Input */}
        <div
          style={{
            background: "#111",
            border: "1px solid #333",
            borderRadius: 12,
            padding: 24,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              color: "#9945FF",
              fontWeight: 700,
              marginBottom: 12,
              fontSize: 13,
            }}
          >
            🔌 Wrap Any API with x402
          </div>
          <p style={{ color: "#aaa", fontSize: 12, marginBottom: 12 }}>
            Paste any API endpoint below. The gateway protects it — callers must
            pay 0.001 SOL on Solana devnet to get a response.
          </p>
          <div style={{ display: "flex", gap: 12 }}>
            <input
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="https://your-api.com/endpoint"
              style={{
                flex: 1,
                background: "#0a0a0a",
                border: "1px solid #9945FF",
                borderRadius: 8,
                padding: "10px 14px",
                color: "#fff",
                fontFamily: "monospace",
                fontSize: 12,
                outline: "none",
              }}
            />
            <button
              style={{
                ...btn("#9945FF"),
                width: "auto",
                padding: "10px 20px",
                whiteSpace: "nowrap",
              }}
              onClick={() =>
                alert(
                  `In production, this wraps:\n${apiUrl}\n\nwith x402 middleware — callers pay 0.001 SOL to access it.`,
                )
              }
            >
              Wrap with x402 →
            </button>
          </div>
          <div style={{ marginTop: 10, fontSize: 11, color: "#555" }}>
            Example: coingecko prices, weather APIs, sports data, AI endpoints
          </div>
        </div>

        {/* Three panels */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 16,
            marginBottom: 24,
          }}
        >
          {/* Free */}
          <div style={{ ...card }}>
            <div style={{ color: "#14F195", fontWeight: 700, fontSize: 13 }}>
              ● Free Endpoint
            </div>
            <p style={{ color: "#aaa", fontSize: 12, margin: 0 }}>
              No payment needed. Open access for all callers.
            </p>
            <button
              onClick={callFree}
              disabled={loading === "free"}
              style={btn("#14F195", "#000")}
            >
              {loading === "free" ? "Calling..." : "Call /free"}
            </button>
            {freeResponse && (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 11, color: "#14F195" }}>
                    ✅ 200 OK
                  </span>
                  <button
                    onClick={() => setShowFree(!showFree)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#555",
                      cursor: "pointer",
                      fontSize: 11,
                    }}
                  >
                    {showFree ? "▲ hide" : "▼ show"}
                  </button>
                </div>
                {showFree && (
                  <div style={responseBox("#14F195")}>
                    {JSON.stringify(freeResponse, null, 2)}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Blocked */}
          <div style={{ ...card }}>
            <div style={{ color: "#FF4444", fontWeight: 700, fontSize: 13 }}>
              ● Protected (No Payment)
            </div>
            <p style={{ color: "#aaa", fontSize: 12, margin: 0 }}>
              Returns 402 — gateway blocks access without payment.
            </p>
            <button
              onClick={callBlocked}
              disabled={loading === "blocked"}
              style={btn("#FF4444")}
            >
              {loading === "blocked" ? "Calling..." : "Call /api/data"}
            </button>
            {blockedResponse && (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 11, color: "#FF4444" }}>
                    🚫 402 Payment Required
                  </span>
                  <button
                    onClick={() => setShowBlocked(!showBlocked)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#555",
                      cursor: "pointer",
                      fontSize: 11,
                    }}
                  >
                    {showBlocked ? "▲ hide" : "▼ show"}
                  </button>
                </div>
                {showBlocked && (
                  <div style={responseBox("#FF4444")}>
                    {JSON.stringify(blockedResponse, null, 2)}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Pay */}
          <div style={{ ...card, border: "1px solid #9945FF" }}>
            <div style={{ color: "#9945FF", fontWeight: 700, fontSize: 13 }}>
              ● Pay & Access
            </div>
            <p style={{ color: "#aaa", fontSize: 12, margin: 0 }}>
              Pay 0.001 SOL on devnet → gateway verifies on-chain → access
              granted.
            </p>
            <button
              onClick={payAndCall}
              disabled={loading === "pay" || !walletAddress}
              style={btn(walletAddress ? "#9945FF" : "#333")}
            >
              {loading === "pay"
                ? "Processing..."
                : !walletAddress
                  ? "Connect Wallet First"
                  : "Pay 0.001 SOL → Get Data"}
            </button>
            {paidResponse && (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      color: paidResponse.error ? "#FF4444" : "#9945FF",
                    }}
                  >
                    {paidResponse.error
                      ? "❌ Error"
                      : "✅ 200 OK — Access Granted"}
                  </span>
                  <button
                    onClick={() => setShowPaid(!showPaid)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#555",
                      cursor: "pointer",
                      fontSize: 11,
                    }}
                  >
                    {showPaid ? "▲ hide" : "▼ show"}
                  </button>
                </div>
                {showPaid && (
                  <div
                    style={responseBox(
                      paidResponse.error ? "#FF4444" : "#9945FF",
                    )}
                  >
                    {JSON.stringify(paidResponse, null, 2)}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* How it works */}
        <div
          style={{
            background: "#111",
            border: "1px solid #222",
            borderRadius: 12,
            padding: 24,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 16, fontSize: 13 }}>
            How It Works
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: 10,
            }}
          >
            {[
              {
                step: "1",
                text: "Client calls GET /api/data",
                color: "#9945FF",
              },
              {
                step: "2",
                text: "Server returns 402 + payment instructions",
                color: "#FF4444",
              },
              {
                step: "3",
                text: "Client pays 0.001 SOL on devnet",
                color: "#9945FF",
              },
              {
                step: "4",
                text: "Retry with X-Payment-Tx header",
                color: "#9945FF",
              },
              {
                step: "5",
                text: "Gateway verifies on-chain → 200 OK",
                color: "#14F195",
              },
            ].map(({ step, text, color }) => (
              <div
                key={step}
                style={{
                  textAlign: "center",
                  padding: 12,
                  background: "#0a0a0a",
                  borderRadius: 8,
                }}
              >
                <div style={{ color, fontSize: 22, fontWeight: 700 }}>
                  {step}
                </div>
                <div style={{ color: "#aaa", fontSize: 11, marginTop: 6 }}>
                  {text}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            textAlign: "center",
            marginTop: 32,
            color: "#444",
            fontSize: 11,
          }}
        >
          Built at Dev3pack Global Hackathon 2026 · Solana x402 Gateway · Devnet
        </div>
      </div>
    </main>
  );
}
