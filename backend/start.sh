#!/bin/bash
# SATYA NETRA - Backend Startup Script

echo "=========================================="
echo "SATYA NETRA - Backend API"
echo "=========================================="
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install dependencies if needed
if [ ! -f "venv/.installed" ]; then
    echo "Installing dependencies..."
    pip install -r requirements.txt
    touch venv/.installed
fi

# Start server
echo ""
echo "Starting FastAPI server..."
echo "API Docs: http://localhost:8000/docs"
echo "Press Ctrl+C to stop"
echo "=========================================="
echo ""

uvicorn main:app --reload --host 0.0.0.0 --port 8000
