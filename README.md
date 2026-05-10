# Solana x402 Micropayment Gateway

A middleware gateway that enables pay-per-use API access using the x402 protocol on Solana. Any API endpoint can be wrapped to require a Solana micropayment before returning data.

## How It Works

1. Client calls a protected API endpoint
2. Server returns `402 Payment Required` with payment instructions
3. Client pays on Solana (devnet)
4. Client retries with transaction signature in header
5. Solana program verifies payment on-chain
6. Server returns the actual data

## Project Structure

solana-x402-gateway/
├── program/ # Solana smart contract (Rust/Anchor)
├── gateway/ # Node.js middleware server
└── frontend/ # Demo UI (Next.js)

## Tech Stack

- Solana Devnet + Anchor framework
- Rust for on-chain program
- Node.js + Express for gateway middleware
- Next.js for frontend demo

## Contract Deployment

- Program ID: (devnet — to be updated)
- Network: Solana Devnet

## Setup Instructions

### Prerequisites

- Node.js v20+
- Rust + Anchor CLI
- Solana CLI

### Run

```bash
git clone <your-repo-url>
cd solana-x402-gateway
cd gateway && npm install && npm run dev
cd frontend && npm install && npm run dev
```

## Demo Video

(coming soon)

## Live Demo

(coming soon)

## License

MIT
