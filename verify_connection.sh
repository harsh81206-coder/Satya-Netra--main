#!/bin/bash
# Verify Frontend-Backend Connection

echo "=========================================="
echo "SATYA NETRA - Connection Verification"
echo "=========================================="
echo ""

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check Backend
echo "Checking Backend..."
if curl -s http://localhost:8000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Backend is running${NC}"
    echo "  URL: http://localhost:8000"
    HEALTH=$(curl -s http://localhost:8000/health)
    echo "  Response: $HEALTH"
else
    echo -e "${RED}✗ Backend is NOT running${NC}"
    echo "  Start with: ./start_backend.sh"
fi
echo ""

# Check Frontend
echo "Checking Frontend..."
if curl -s http://localhost:5173 > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Frontend is running${NC}"
    echo "  URL: http://localhost:5173"
else
    echo -e "${RED}✗ Frontend is NOT running${NC}"
    echo "  Start with: ./start_frontend.sh"
fi
echo ""

# Test API Endpoint
echo "Testing API Connection..."
if curl -s http://localhost:8000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓ API is reachable${NC}"
    echo ""
    echo "Available Endpoints:"
    echo "  - Health: http://localhost:8000/health"
    echo "  - API Docs: http://localhost:8000/docs"
    echo "  - Scan Image: POST http://localhost:8000/scan/image"
    echo "  - Scan Video: POST http://localhost:8000/scan/video"
    echo "  - Stream Start: POST http://localhost:8000/stream/start"
    echo "  - Stream Status: GET http://localhost:8000/stream/status"
else
    echo -e "${RED}✗ API is NOT reachable${NC}"
fi
echo ""

echo "=========================================="
echo "Next Steps:"
echo "1. Open http://localhost:5173 in browser"
echo "2. Open browser DevTools (F12)"
echo "3. Check Console for '[App] Backend connected successfully'"
echo "4. Try uploading an image to test connection"
echo "=========================================="
