#!/bin/bash

echo "Starting Photo Server..."
node photo-server.cjs &
PHOTO_SERVER_PID=$!

echo "Starting Development Server..."
npm run dev &
DEV_SERVER_PID=$!

echo "Photo Server PID: $PHOTO_SERVER_PID"
echo "Dev Server PID: $DEV_SERVER_PID"

echo "Servers started!"
echo "Photo Server: http://localhost:3001"
echo "Dev Server: https://192.168.0.8:5174"

# Wait for both processes
wait $PHOTO_SERVER_PID $DEV_SERVER_PID 