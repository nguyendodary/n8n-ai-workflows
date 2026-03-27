#!/bin/bash
# ============================================
# AI Automation Platform - Setup Script (Linux/Mac)
# ============================================

set -e

echo ""
echo "========================================"
echo "  AI Automation Platform Setup"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check prerequisites
echo -e "${GREEN}[1/6]${NC} Checking prerequisites..."

command -v docker >/dev/null 2>&1 || { echo -e "${RED}[ERROR]${NC} Docker not found"; exit 1; }
command -v node >/dev/null 2>&1 || { echo -e "${RED}[ERROR]${NC} Node.js not found"; exit 1; }

echo -e "${GREEN}[OK]${NC} Docker and Node.js found"

# Copy environment file
echo ""
echo -e "${GREEN}[2/6]${NC} Setting up environment configuration..."

if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}[OK]${NC} Created .env from .env.example"
    echo -e "${YELLOW}[!]${NC} Please edit .env and add your API keys"
else
    echo -e "${GREEN}[OK]${NC} .env already exists"
fi

# Install backend dependencies
echo ""
echo -e "${GREEN}[3/6]${NC} Installing backend dependencies..."

cd backend
if [ ! -d "node_modules" ]; then
    npm install
    echo -e "${GREEN}[OK]${NC} Backend dependencies installed"
else
    echo -e "${GREEN}[OK]${NC} Backend dependencies already installed"
fi
cd ..

# Build Docker images
echo ""
echo -e "${GREEN}[4/6]${NC} Building Docker images..."

docker compose build
echo -e "${GREEN}[OK]${NC} Docker images built"

# Start services
echo ""
echo -e "${GREEN}[5/6]${NC} Starting services..."
docker compose up -d
echo -e "${GREEN}[OK]${NC} Services started"

# Wait for services
echo ""
echo -e "${GREEN}[6/6]${NC} Waiting for services to be healthy..."
sleep 15

echo ""
echo "========================================"
echo "  Setup Complete!"
echo "========================================"
echo ""
echo "Services:"
echo "  n8n:      http://localhost:5678"
echo "  Backend:  http://localhost:3000"
echo "  Redis:    localhost:6379"
echo ""
echo "Next steps:"
echo "  1. Edit .env with your API keys"
echo "  2. Import workflows from n8n/workflows/"
echo "  3. Configure Gmail OAuth2 in n8n"
echo "  4. Set up Notion integration in n8n"
echo ""
echo "Useful commands:"
echo "  docker compose logs -f    (view logs)"
echo "  docker compose down       (stop services)"
echo "  docker compose restart    (restart services)"
echo ""
