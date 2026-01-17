#!/bin/bash
# Start Backend Server Only

cd "$(dirname "$0")/backend"

echo "Starting SATYA NETRA Backend..."
echo ""

# Create venv if needed
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate venv
source venv/bin/activate

# Install dependencies if needed
if [ ! -f "venv/.installed" ]; then
    echo "Installing dependencies..."
    pip install -q fastapi uvicorn python-multipart opencv-python-headless Pillow numpy 2>&1 | tail -3
    touch venv/.installed
fi

echo "Starting FastAPI server..."
echo "Backend: http://localhost:8000"
echo "API Docs: http://localhost:8000/docs"
echo "Press Ctrl+C to stop"
echo ""

uvicorn main:app --reload --host 0.0.0.0 --port 8000
