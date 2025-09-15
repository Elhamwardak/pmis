#!/bin/bash

echo "🚀 Starting RTMP Server Setup for Ayrus Camera"
echo "=============================================="
echo ""

echo "📋 Current Configuration:"
echo "   Camera IP: 192.168.0.10"
echo "   RTMP Server: 192.168.0.11:1935"
echo "   Stream Name: stream1"
echo "   HTTP Server: http://192.168.0.11:8080"
echo ""

echo "🔧 Setup Options:"
echo "1. Run setup script (requires sudo)"
echo "2. Start basic Node.js server"
echo "3. Manual nginx setup"
echo ""

read -p "Choose option (1-3): " choice

case $choice in
    1)
        echo "📦 Running full setup script..."
        chmod +x setup-rtmp-server.sh
        ./setup-rtmp-server.sh
        ;;
    2)
        echo "🚀 Starting basic Node.js RTMP server..."
        node rtmp-server.cjs
        ;;
    3)
        echo "📝 Manual setup instructions:"
        echo ""
        echo "1. Install nginx with RTMP module:"
        echo "   sudo apt update"
        echo "   sudo apt install nginx libnginx-mod-rtmp"
        echo ""
        echo "2. Copy nginx configuration:"
        echo "   sudo cp nginx-rtmp.conf /etc/nginx/nginx.conf"
        echo ""
        echo "3. Create directories:"
        echo "   sudo mkdir -p /tmp/hls /tmp/nginx"
        echo "   sudo cp public/viewer.html /tmp/nginx/"
        echo ""
        echo "4. Set permissions:"
        echo "   sudo chown -R www-data:www-data /tmp/hls"
        echo "   sudo chmod -R 755 /tmp/hls"
        echo ""
        echo "5. Test and restart nginx:"
        echo "   sudo nginx -t"
        echo "   sudo systemctl restart nginx"
        echo ""
        echo "6. Configure camera to push to:"
        echo "   rtmp://192.168.0.11:1935/live/stream1"
        echo ""
        echo "7. View stream at:"
        echo "   http://192.168.0.11:8080/view"
        ;;
    *)
        echo "❌ Invalid option"
        exit 1
        ;;
esac

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next Steps:"
echo "1. Configure your Ayrus camera to push to: rtmp://192.168.0.11:1935/live/stream1"
echo "2. Open http://192.168.0.11:8080/view in your browser"
echo "3. Check http://192.168.0.11:8080/stat for stream status"
echo ""
echo "🔗 URLs:"
echo "   Stream Viewer: http://192.168.0.11:8080/view"
echo "   RTMP Stats: http://192.168.0.11:8080/stat"
echo "   HLS Stream: http://192.168.0.11:8080/hls/stream1.m3u8"
echo "   HTTP-FLV Stream: http://192.168.0.11:8080/live/stream1.flv"
echo ""
echo "🔧 Troubleshooting:"
echo "   - Check nginx status: sudo systemctl status nginx"
echo "   - View logs: sudo tail -f /var/log/nginx/error.log"
echo "   - Test RTMP port: nc -zv 192.168.0.11 1935" 