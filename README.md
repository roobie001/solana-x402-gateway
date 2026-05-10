# Solana x402 Micropayment Gateway

This repo demonstrates an HTTP 402 payment flow on Solana devnet. A frontend requests protected data, the gateway responds with payment instructions, the user pays with Phantom, and the request is retried with the transaction signature as proof.

Built for Dev3pack 2026.

## Project Structure

```text
solana-x402-gateway/
|-- frontend/               # Next.js demo UI
|-- gateway/                # Express gateway and x402 middleware
|-- program/                # Optional Anchor program
|-- start.bat
`-- start.sh
```

## Tech Stack

- Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS
- Wallets: Solana Wallet Adapter, Phantom
- Gateway: Express, TypeScript, `@solana/web3.js`
- Network: Solana devnet

## Flow

1. Client calls `GET /api/data`.
2. Gateway returns `402 Payment Required` with recipient, amount, and network.
3. Client sends `0.001 SOL` on devnet.
4. Client retries `GET /api/data` with `X-Payment-Tx: <signature>`.
5. Gateway verifies the transaction and returns premium data.

## Quick Start

### Gateway

```bash
cd gateway
npm install
```

Create `.env`:

```env
RECIPIENT_WALLET=your_devnet_wallet_address_here
PORT=3001
```

Run:

```bash
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

## Endpoints

### `GET /free`

Returns free demo data with no payment required.

### `GET /api/data`

Without `X-Payment-Tx`, returns:

```json
{
  "error": "Payment required",
  "amount": "0.001",
  "token": "SOL",
  "network": "devnet",
  "recipient": "..."
}
```

With a valid transaction signature, returns premium demo data.

## Frontend Notes

- `frontend/app/page.tsx` is a client component.
- Wallet adapters are instantiated only in the browser.
- The UI is wrapped in both `WalletProvider` and `WalletModalProvider`.
- The wallet button uses the Solana wallet adapter UI styles.

## Scripts

### Frontend

```bash
npm run dev
npm run build
npm run start
npm run lint
```

### Gateway

```bash
npm run dev
npm run build
npm run start
```

## Current Demo Scope

This pass is focused on frontend compilation and wallet connectivity for the demo. Gateway hardening and Anchor-level replay protection are intentionally left for a later pass.
