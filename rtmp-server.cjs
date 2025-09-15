const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Create Express app
const app = express();
const server = http.createServer(app);

// Serve static files
app.use(express.static('public'));

// Store active streams
const activeStreams = new Map();

// RTMP server simulation (since we can't easily create a full RTMP server in Node.js)
// We'll create a simple HTTP endpoint that can receive video data
app.post('/rtmp/stream', (req, res) => {
    console.log('Received RTMP stream data');
    res.status(200).json({ status: 'received' });
});

// Endpoint to check if stream is active
app.get('/api/streams', (req, res) => {
    res.json({
        streams: Array.from(activeStreams.keys()),
        count: activeStreams.size
    });
});

// Serve a simple HTML page to view streams
app.get('/view', (req, res) => {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>RTMP Stream Viewer</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .stream-container { margin: 20px 0; }
            video { max-width: 100%; border: 1px solid #ccc; }
        </style>
    </head>
    <body>
        <h1>RTMP Stream Viewer</h1>
        <div class="stream-container">
            <h3>Camera Stream</h3>
            <video id="videoPlayer" controls autoplay>
                <source src="/stream/camera" type="video/mp4">
                Your browser does not support the video tag.
            </video>
        </div>
        <div>
            <h3>Stream Status</h3>
            <p>Camera IP: 192.168.0.10</p>
            <p>RTMP Server: 192.168.0.11:1935</p>
            <p>Status: <span id="status">Waiting for stream...</span></p>
        </div>
        <script>
            // Check stream status
            fetch('/api/streams')
                .then(response => response.json())
                .then(data => {
                    document.getElementById('status').textContent = 
                        data.count > 0 ? 'Active streams: ' + data.count : 'No active streams';
                });
        </script>
    </body>
    </html>
    `;
    res.send(html);
});

// Stream endpoint (placeholder for now)
app.get('/stream/camera', (req, res) => {
    // For now, return a placeholder video or redirect to camera web interface
    res.redirect('http://192.168.0.10/');
});

const PORT = 3002;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`RTMP Server running on http://0.0.0.0:${PORT}`);
    console.log(`Stream viewer: http://0.0.0.0:${PORT}/view`);
    console.log(`API endpoint: http://0.0.0.0:${PORT}/api/streams`);
    console.log('');
    console.log('To receive RTMP streams from camera:');
    console.log('1. Camera should push to: rtmp://192.168.0.11:1935/live/stream1');
    console.log('2. You can view streams at: http://192.168.0.8:3002/view');
});

console.log('RTMP Server started!');
console.log('Note: This is a basic HTTP server. For full RTMP functionality,');
console.log('you might need to use a dedicated RTMP server like nginx-rtmp.'); 