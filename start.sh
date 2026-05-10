#!/usr/bin/env bash

# x402 Micropayment Gateway - Startup Guide
# Run this script to start all three services

echo "🚀 Solana x402 Micropayment Gateway - Dev3pack 2026"
echo "=================================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo "${YELLOW}Checking prerequisites...${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+ from https://nodejs.org"
    exit 1
fi

echo "${GREEN}✓ Node.js installed${NC} ($(node --version))"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found"
    exit 1
fi

echo "${GREEN}✓ npm installed${NC} ($(npm --version))"

echo ""
echo "${YELLOW}Starting services...${NC}"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "${YELLOW}Shutting down services...${NC}"
    kill $GATEWAY_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

# Start Gateway (Port 3001)
echo "${BLUE}[1/2] Starting Gateway on port 3001...${NC}"
cd gateway
npm run dev &
GATEWAY_PID=$!
sleep 3
echo "${GREEN}✓ Gateway started (PID: $GATEWAY_PID)${NC}"
echo "    📍 Free endpoint: http://localhost:3001/free"
echo "    💳 Protected endpoint: http://localhost:3001/api/data"
cd ..
echo ""

# Start Frontend (Port 3000)
echo "${BLUE}[2/2] Starting Frontend on port 3000...${NC}"
cd frontend
npm run dev &
FRONTEND_PID=$!
sleep 5
echo "${GREEN}✓ Frontend started (PID: $FRONTEND_PID)${NC}"
echo "    🌐 Open browser: http://localhost:3000"
cd ..
echo ""

echo "${GREEN}=================================================="
echo "✓ All services running!"
echo "=================================================="
echo ""
echo "📱 Frontend: http://localhost:3000"
echo "🔌 Gateway API: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Keep running
wait
