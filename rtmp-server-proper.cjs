const NodeMediaServer = require('node-media-server');
const express = require('express');
const path = require('path');
const fs = require('fs');

// Create Express app for HTTP streaming
const app = express();
const PORT = 8080;

// Serve static files
app.use(express.static('public'));

// Serve HLS streams
app.use('/hls', express.static('/tmp/hls'));

// API endpoint to check stream status
app.get('/api/streams', (req, res) => {
  const streams = [];
  if (fs.existsSync('/tmp/hls')) {
    const files = fs.readdirSync('/tmp/hls');
    files.forEach(file => {
      if (file.endsWith('.m3u8')) {
        streams.push({
          name: file.replace('.m3u8', ''),
          url: `/hls/${file}`,
          type: 'hls'
        });
      }
    });
  }
  res.json({ streams });
});

// Start HTTP server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 HTTP Server running on http://0.0.0.0:${PORT}`);
  console.log(`📺 Stream viewer: http://localhost:${PORT}/viewer.html`);
  console.log(`📊 API: http://localhost:${PORT}/api/streams`);
});

// RTMP Server Configuration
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
  },
  trans: {
    ffmpeg: '/usr/bin/ffmpeg',
    tasks: [
      {
        app: 'live',
        hls: true,
        hlsFlags: '[hls_time=2:hls_list_size=3:hls_flags=delete_segments]',
        dash: true,
        dashFlags: '[f=dash:window_size=3:extra_window_size=5]'
      }
    ]
  }
};

// Create RTMP server
const nms = new NodeMediaServer(config);

// Handle RTMP events
nms.on('prePublish', (id, StreamPath, args) => {
  console.log(`📹 Stream started: ${StreamPath}`);
  console.log(`🔗 Stream ID: ${id}`);
  console.log(`📋 Args:`, args);
  
  // Create HLS directory if it doesn't exist
  const hlsDir = '/tmp/hls';
  if (!fs.existsSync(hlsDir)) {
    fs.mkdirSync(hlsDir, { recursive: true });
  }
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
console.log(`   HTTP Stream: http://192.168.0.11:${PORT}/live/stream1.flv`);
console.log(`   HLS Stream: http://192.168.0.11:${PORT}/live/stream1/index.m3u8`);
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