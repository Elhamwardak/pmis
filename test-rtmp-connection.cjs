const net = require('net');

console.log('🧪 Testing RTMP Server Connection...');

// Test RTMP port connection
const client = new net.Socket();

client.connect(1935, '192.168.0.11', () => {
    console.log('✅ RTMP Port 1935 is accessible');
    console.log('📹 Camera should be able to connect to: rtmp://192.168.0.11:1935/live/stream1');
    client.destroy();
});

client.on('error', (err) => {
    console.log('❌ RTMP Port 1935 is not accessible:', err.message);
});

// Test HTTP server
const http = require('http');

const options = {
    hostname: 'localhost',
    port: 8080,
    path: '/api/streams',
    method: 'GET'
};

const req = http.request(options, (res) => {
    console.log('✅ HTTP Server is running on port 8080');
    console.log('📺 Stream viewer available at: http://localhost:8080/viewer.html');
    
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    
    res.on('end', () => {
        try {
            const streams = JSON.parse(data);
            console.log('📊 Current streams:', streams);
        } catch (e) {
            console.log('📊 Server response:', data);
        }
    });
});

req.on('error', (err) => {
    console.log('❌ HTTP Server error:', err.message);
});

req.end();

console.log('');
console.log('🔧 Camera Configuration Summary:');
console.log('   Camera IP: 192.168.0.10');
console.log('   RTMP Server: 192.168.0.11:1935');
console.log('   Application: live');
console.log('   Stream Name: stream1');
console.log('');
console.log('📹 Expected RTMP URL: rtmp://192.168.0.11:1935/live/stream1');
console.log('🌐 Stream Viewer: http://localhost:8080/viewer.html');
console.log('');
console.log('💡 Next Steps:');
console.log('   1. Configure camera to push to rtmp://192.168.0.11:1935/live/stream1');
console.log('   2. Check camera web interface for RTMP settings');
console.log('   3. Enable RTMP push in camera settings');
console.log('   4. Check stream viewer for incoming video'); 