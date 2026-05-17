#!/bin/bash
# Quick Start Guide for Invar

echo "====================================="
echo "Invar - Real-Time Metrics Platform"
echo "====================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo ""

# Start Backend
echo "📦 Starting Backend Server..."
cd backend

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
fi

npm start &
BACKEND_PID=$!
echo "✅ Backend started (PID: $BACKEND_PID)"
echo ""

# Give backend time to start
sleep 3

# Start Frontend
echo "⚛️  Starting Frontend Server..."
cd ../frontend

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

npm start &
FRONTEND_PID=$!
echo "✅ Frontend started (PID: $FRONTEND_PID)"
echo ""

echo "====================================="
echo "🎉 Invar is running!"
echo "====================================="
echo "Backend:  http://localhost:3001"
echo "Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo "====================================="

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
