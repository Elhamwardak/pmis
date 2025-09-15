#!/bin/bash

echo "🔍 Camera Connection Test"
echo "========================"

echo ""
echo "1. Testing camera reachability..."
ping -c 2 192.168.0.10 > /dev/null
if [ $? -eq 0 ]; then
    echo "✅ Camera is reachable"
else
    echo "❌ Camera is not reachable"
    exit 1
fi

echo ""
echo "2. Testing RTMP server..."
nc -zv 192.168.0.11 1935 > /dev/null
if [ $? -eq 0 ]; then
    echo "✅ RTMP server is accessible"
else
    echo "❌ RTMP server is not accessible"
    exit 1
fi

echo ""
echo "3. Checking server status..."
curl -s http://localhost:8080/api/streams | jq . 2>/dev/null || curl -s http://localhost:8080/api/streams

echo ""
echo "4. Network connectivity test..."
echo "Camera IP: 192.168.0.10"
echo "Server IP: 192.168.0.11"
echo "RTMP Port: 1935"

echo ""
echo "📹 Camera Configuration Required:"
echo "================================="
echo "1. Open camera web interface: http://192.168.0.10/"
echo "2. Find RTMP settings (usually under Settings → Network → RTMP)"
echo "3. Enter this URL: rtmp://192.168.0.11:1935/live/stream1"
echo "4. Enable RTMP push"
echo "5. Save settings"

echo ""
echo "📺 To view stream:"
echo "=================="
echo "VLC: Media → Open Network Stream → rtmp://192.168.0.11:1935/live/stream1"
echo "OBS: Add Media Source → rtmp://192.168.0.11:1935/live/stream1"
echo "Command: ffplay rtmp://192.168.0.11:1935/live/stream1"

echo ""
echo "🔍 Troubleshooting:"
echo "=================="
echo "• Make sure camera supports RTMP push"
echo "• Check camera RTMP settings are saved"
echo "• Verify network firewall allows RTMP traffic"
echo "• Try different stream names: stream1, camera1, live, etc." 