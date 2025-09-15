const express = require('express');
const fetch = require('node-fetch');

// For self-signed HTTPS cameras (development only)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const app = express();
const PORT = 4000;

// Camera credentials and URL
const CAMERA_URL = 'https://192.168.1.108/cgi-bin/snapshot.cgi?channel=1';
const CAMERA_USER = 'admin';
const CAMERA_PASS = 'Admin123456';

app.get('/api/proxy/camera-snapshot', async (req, res) => {
  try {
    // Fetch the image from the camera with basic auth
    const response = await fetch(CAMERA_URL, {
      headers: {
        'Authorization': 'Basic ' + Buffer.from(`${CAMERA_USER}:${CAMERA_PASS}`).toString('base64')
      }
    });

    if (!response.ok) {
      return res.status(response.status).send('Camera error');
    }

    // Set CORS header
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Content-Type', response.headers.get('content-type') || 'image/jpeg');

    // Pipe the image data to the client
    response.body.pipe(res);
  } catch (err) {
    res.status(500).send('Proxy error: ' + err.message);
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
}); 