const NodeMediaServer = require('node-media-server');
const express = require('express');
const path = require('path');
const fs = require('fs');

// Create Express app for HTTP streaming
const app = express();
const PORT = 8080;

// Serve static files
app.use(express.static('public'));

// API endpoint to check stream status
app.get('/api/streams', (req, res) => {
  res.json({ 
    streams: [],
    message: "RTMP server is running. Camera should connect to rtmp://192.168.0.11:1935/live/stream1"
  });
});

// Start HTTP server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 HTTP Server running on http://0.0.0.0:${PORT}`);
  console.log(`📺 Stream viewer: http://localhost:${PORT}/viewer.html`);
  console.log(`📊 API: http://localhost:${PORT}/api/streams`);
});

// RTMP Server Configuration - Basic (no transcoding)
const config = {
  rtmp: {
    port: 1935,
    chunk_size: 60000,
    gop_cache: true,
    ping: 30,
    ping_timeout: 60
  },
  http: {
    port: 8001,
    allow_origin: '*'
  }
};

// Create RTMP server
const nms = new NodeMediaServer(config);

// Handle RTMP events
nms.on('prePublish', (id, StreamPath, args) => {
  console.log(`📹 Stream started: ${StreamPath}`);
  console.log(`🔗 Stream ID: ${id}`);
  console.log(`📋 Args:`, args);
});

nms.on('donePublish', (id, StreamPath, args) => {
  console.log(`⏹️ Stream ended: ${StreamPath}`);
});

nms.on('postPlay', (id, StreamPath, args) => {
  console.log(`▶️ Stream being played: ${StreamPath}`);
});

nms.on('donePlay', (id, StreamPath, args) => {
  console.log(`⏹️ Stream stopped playing: ${StreamPath}`);
});

// Start RTMP server
nms.run();

console.log('🎥 RTMP Server Configuration:');
console.log(`   RTMP Port: ${config.rtmp.port}`);
console.log(`   HTTP Port: ${config.http.port}`);
console.log(`   HTTP Server: ${PORT}`);
console.log('');
console.log('📹 Expected camera configuration:');
console.log(`   RTMP URL: rtmp://192.168.0.11:1935/live/stream1`);
console.log('');
console.log('🔧 Camera should be configured to push to:');
console.log(`   Server: 192.168.0.11`);
console.log(`   Port: 1935`);
console.log(`   Application: live`);
console.log(`   Stream Name: stream1`);
console.log('');
console.log('🌐 Server is listening on:');
console.log(`   RTMP: 0.0.0.0:1935`);
console.log(`   HTTP: 0.0.0.0:${PORT}`);
console.log('');
console.log('💡 Camera Configuration:');
console.log(`   Enter this URL in camera: rtmp://192.168.0.11:1935/live/stream1`);
console.log('');
console.log('📺 To view the stream:');
console.log(`   Use VLC: Media → Open Network Stream → rtmp://192.168.0.11:1935/live/stream1`);
console.log(`   Or use OBS: Add Media Source → rtmp://192.168.0.11:1935/live/stream1`); 