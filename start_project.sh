#!/bin/bash

echo "================================================"
echo "  SURAKSHA - Online Crime Reporting System"
echo "================================================"
echo ""

# Start Backend
echo "[1/2] Starting Backend Server (Port 5000)..."
cd "online crime reporting system(Backend)"

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
fi

npm run dev &
BACKEND_PID=$!
cd ..

sleep 3

# Start Frontend
echo "[2/2] Starting Frontend (Port 3000)..."
cd "online crime reporting system (Fronted)/online-crime-reporting-system"

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

npm start &
FRONTEND_PID=$!
cd ../..

echo ""
echo "================================================"
echo "  Backend  : http://localhost:5000"
echo "  Frontend : http://localhost:3000"
echo "  Admin    : http://localhost:3000/admin"
echo "  Register : http://localhost:3000/admin/register"
echo "================================================"
echo ""
echo "Press Ctrl+C to stop both servers"

wait $BACKEND_PID $FRONTEND_PID
