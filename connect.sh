#!/bin/bash
# SATYA NETRA - Connect Frontend & Backend
# Run this script to start both servers

echo "=========================================="
echo "SATYA NETRA - Starting Servers"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if ports are available
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        echo -e "${RED}Port $1 is already in use${NC}"
        return 1
    else
        echo -e "${GREEN}Port $1 is available${NC}"
        return 0
    fi
}

echo "Checking ports..."
check_port 8000 || exit 1
check_port 5173 || exit 1
echo ""

# Start Backend
echo -e "${YELLOW}Starting Backend...${NC}"
cd backend

# Check if venv exists, create if not
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate venv and install dependencies
source venv/bin/activate
if [ ! -f "venv/.installed" ]; then
    echo "Installing backend dependencies..."
    pip install -q fastapi uvicorn python-multipart opencv-python-headless Pillow numpy torch torchvision --index-url https://download.pytorch.org/whl/cpu 2>&1 | tail -5
    touch venv/.installed
fi

# Start backend in background
echo "Starting FastAPI server on http://localhost:8000..."
uvicorn main:app --host 0.0.0.0 --port 8000 --reload > ../backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"
echo ""

# Wait for backend to start
echo "Waiting for backend to start..."
sleep 3

# Check backend health
if curl -s http://localhost:8000/health > /dev/null; then
    echo -e "${GREEN}✓ Backend is running${NC}"
else
    echo -e "${RED}✗ Backend failed to start. Check backend.log${NC}"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

echo ""

# Start Frontend
cd ..
echo -e "${YELLOW}Starting Frontend...${NC}"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

# Start frontend in background
echo "Starting Vite dev server on http://localhost:5173..."
npm run dev > frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"
echo ""

# Wait for frontend to start
echo "Waiting for frontend to start..."
sleep 5

# Check frontend
if curl -s http://localhost:5173 > /dev/null; then
    echo -e "${GREEN}✓ Frontend is running${NC}"
else
    echo -e "${YELLOW}Frontend may still be starting...${NC}"
fi

echo ""
echo "=========================================="
echo -e "${GREEN}Servers Started Successfully!${NC}"
echo "=========================================="
echo ""
echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:8000"
echo "API Docs: http://localhost:8000/docs"
echo ""
echo "Logs:"
echo "  Backend:  tail -f backend.log"
echo "  Frontend: tail -f frontend.log"
echo ""
echo "To stop servers:"
echo "  kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "Press Ctrl+C to stop this script (servers will continue running)"
echo ""

# Keep script running
wait
