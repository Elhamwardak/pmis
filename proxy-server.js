import express from 'express';
import DigestFetch from 'digest-fetch';

// For self-signed HTTPS cameras (development only)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const app = express();
const PORT = 4000;

// CORS middleware for all routes and all responses
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  next();
});

// Camera credentials and URL
const CAMERA_URL = 'https://192.168.1.108/cgi-bin/snapshot.cgi?channel=1';
const CAMERA_USER = 'admin';
const CAMERA_PASS = 'Admin123456';

const client = new DigestFetch(CAMERA_USER, CAMERA_PASS);

app.get('/api/proxy/camera-snapshot', async (req, res) => {
  try {
    const response = await client.fetch(CAMERA_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });

    console.log('Camera response status:', response.status);

    if (!response.ok) {
      res.status(response.status);
      res.set('Content-Type', 'text/plain');
      return res.send('Camera error: ' + response.statusText);
    }

    res.set('Content-Type', response.headers.get('content-type') || 'image/jpeg');
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    res.send(buffer);
  } catch (err) {
    res.status(500);
    res.set('Content-Type', 'text/plain');
    res.send('Proxy error: ' + err.message);
    console.error('Proxy error:', err);
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
});