#!/bin/bash

echo "🚀 Setting up RTMP Server for Ayrus Camera..."

# Update package list
echo "📦 Updating package list..."
sudo apt update

# Install nginx and RTMP module
echo "📦 Installing nginx with RTMP module..."
sudo apt install -y nginx libnginx-mod-rtmp

# Create necessary directories
echo "📁 Creating directories..."
sudo mkdir -p /tmp/hls
sudo mkdir -p /tmp/nginx
sudo mkdir -p /var/log/nginx

# Copy the viewer HTML
echo "📄 Setting up viewer..."
sudo cp public/viewer.html /tmp/nginx/

# Copy nginx configuration
echo "⚙️ Configuring nginx..."
sudo cp nginx-rtmp.conf /etc/nginx/nginx.conf

# Set permissions
echo "🔐 Setting permissions..."
sudo chown -R www-data:www-data /tmp/hls
sudo chmod -R 755 /tmp/hls

# Test nginx configuration
echo "🧪 Testing nginx configuration..."
sudo nginx -t

if [ $? -eq 0 ]; then
    echo "✅ Nginx configuration is valid!"
    
    # Restart nginx
    echo "🔄 Restarting nginx..."
    sudo systemctl restart nginx
    
    # Enable nginx to start on boot
    echo "🔧 Enabling nginx to start on boot..."
    sudo systemctl enable nginx
    
    echo ""
    echo "🎉 RTMP Server setup complete!"
    echo ""
    echo "📋 Configuration Summary:"
    echo "   Camera IP: 192.168.0.10"
    echo "   RTMP Server: 192.168.0.11:1935"
    echo "   Stream Name: stream1"
    echo "   HTTP Server: http://192.168.0.11:8080"
    echo ""
    echo "🔗 URLs:"
    echo "   Stream Viewer: http://192.168.0.11:8080/view"
    echo "   RTMP Stats: http://192.168.0.11:8080/stat"
    echo "   HLS Stream: http://192.168.0.11:8080/hls/stream1.m3u8"
    echo "   HTTP-FLV Stream: http://192.168.0.11:8080/live/stream1.flv"
    echo ""
    echo "📝 Next Steps:"
    echo "1. Configure your camera to push to: rtmp://192.168.0.11:1935/live/stream1"
    echo "2. Open http://192.168.0.11:8080/view in your browser"
    echo "3. Check http://192.168.0.11:8080/stat for stream status"
    echo ""
    echo "🔧 To check nginx status: sudo systemctl status nginx"
    echo "🔧 To view logs: sudo tail -f /var/log/nginx/error.log"
    
else
    echo "❌ Nginx configuration test failed!"
    echo "Please check the configuration file."
fi 