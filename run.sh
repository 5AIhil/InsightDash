#!/bin/bash

echo "Starting InsightDash Backend and Frontend concurrently..."

# Start backend in background
(cd backend && npm start) &
BACKEND_PID=$!

# Wait 2 seconds for backend to initialize
sleep 2

# Start frontend in background
(cd frontend && npm run dev) &
FRONTEND_PID=$!

# Trap Ctrl+C to kill both background processes
trap "echo 'Shutting down...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT TERM EXIT

# Wait for both processes
wait
