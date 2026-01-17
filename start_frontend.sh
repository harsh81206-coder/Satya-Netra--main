#!/bin/bash
# Start Frontend Server Only

cd "$(dirname "$0")"

echo "Starting SATYA NETRA Frontend..."
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

echo "Starting Vite dev server..."
echo "Frontend: http://localhost:5173"
echo "Press Ctrl+C to stop"
echo ""

npm run dev
