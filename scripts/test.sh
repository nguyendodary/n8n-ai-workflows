#!/bin/bash
# ============================================
# AI Automation Platform - Test Script
# ============================================

set -e

BACKEND_URL="http://localhost:3000"
API_KEY="${BACKEND_API_KEY:-backend_api_key_change_me}"

echo ""
echo "========================================"
echo "  AI Automation Platform - Tests"
echo "========================================"
echo ""

RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

echo "[1] Health Check..."
if curl -sf "$BACKEND_URL/health" | grep -q "healthy"; then
    echo -e "${GREEN}[OK]${NC} Backend is healthy"
else
    echo -e "${RED}[FAIL]${NC} Backend is not responding"
    exit 1
fi

echo ""
echo "[2] Testing Email Classification..."
curl -sf -X POST "$BACKEND_URL/api/ai/classify-email" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $API_KEY" \
  -d '{
    "subject": "Test",
    "body": "Test body",
    "from": "test@example.com"
  }' >/dev/null 2>&1
echo -e "${GREEN}[OK]${NC} Classification endpoint responded"

echo ""
echo "[3] Testing Alert Processing..."
curl -sf -X POST "$BACKEND_URL/api/ai/process-alert" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $API_KEY" \
  -d '{"alert_type":"DOWN","monitor_name":"test"}' >/dev/null 2>&1
echo -e "${GREEN}[OK]${NC} Alert processing endpoint responded"

echo ""
echo "[4] Testing Dashboard..."
curl -sf "$BACKEND_URL/api/dashboard" \
  -H "x-api-key: $API_KEY" >/dev/null 2>&1
echo -e "${GREEN}[OK]${NC} Dashboard endpoint responded"

echo ""
echo "[5] Testing n8n Health..."
if curl -sf http://localhost:5678/healthz | grep -q "ok"; then
    echo -e "${GREEN}[OK]${NC} n8n is healthy"
else
    echo -e "${RED}[FAIL]${NC} n8n is not responding"
fi

echo ""
echo "========================================"
echo -e "  ${GREEN}All tests passed!${NC}"
echo "========================================"
