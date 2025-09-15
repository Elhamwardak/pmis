# 🎥 Ayrus Camera RTMP Setup Guide

## ✅ Current Status
- **RTMP Server:** ✅ Running on `192.168.0.11:1935`
- **HTTP Server:** ✅ Running on `192.168.0.11:8080`
- **Network:** ✅ Camera reachable at `192.168.0.10`
- **Streams:** ⏳ Waiting for camera to push stream

## 🔧 Camera Configuration

### Step 1: Access Camera Web Interface
1. Open your browser and go to: `http://192.168.0.10/`
2. Log in with your camera credentials
3. Look for **RTMP Settings** or **Stream Settings**

### Step 2: Configure RTMP Push Settings
In the camera's web interface, find and configure:

**RTMP Server Settings:**
- **Server Address:** `192.168.0.11`
- **Port:** `1935`
- **Application:** `live`
- **Stream Name:** `stream1`
- **Enable RTMP Push:** ✅ Check this box
- **Save Settings**

### Step 3: Alternative RTMP Settings
If the above doesn't work, try these variations:

**Option A:**
- Server: `192.168.0.11`
- Port: `1935`
- Stream Key: `stream1`
- Full URL: `rtmp://192.168.0.11:1935/live/stream1`

**Option B:**
- Server: `192.168.0.11`
- Port: `1935`
- Application: `live`
- Stream: `stream1`

## 📺 Testing the Stream

### Method 1: Web Viewer
1. Open: `http://localhost:8080/viewer.html`
2. Click "Load HLS Stream" or "Load FLV Stream"
3. Look for incoming video

### Method 2: Direct URLs
Try these URLs in your browser:
- **HLS:** `http://localhost:8080/live/stream1/index.m3u8`
- **FLV:** `http://localhost:8080/live/stream1.flv`

### Method 3: VLC Player
1. Open VLC
2. Go to Media → Open Network Stream
3. Enter: `rtmp://192.168.0.11:1935/live/stream1`

## 🔍 Troubleshooting

### If No Stream Appears:
1. **Check Camera Settings:**
   - Verify RTMP is enabled
   - Check server address is `192.168.0.11`
   - Verify port is `1935`

2. **Check Network:**
   ```bash
   ping 192.168.0.10
   nc -zv 192.168.0.11 1935
   ```

3. **Check Server Logs:**
   ```bash
   # Look for connection attempts
   tail -f /var/log/syslog | grep rtmp
   ```

4. **Test Camera Connection:**
   ```bash
   curl -I http://192.168.0.10/
   ```

### Common Issues:
- **"Connection refused":** Camera can't reach server
- **"No stream":** Camera not pushing to correct URL
- **"Format not supported":** Browser can't play stream format

## 📊 Monitoring

### Check Active Streams:
```bash
curl http://localhost:8080/api/streams
```

### Server Status:
```bash
# Check if server is running
ps aux | grep rtmp-server-proper
```

### Network Status:
```bash
# Check IP addresses
ip addr show eth0
```

## 🎯 Expected Results

When working correctly, you should see:
1. **Camera pushing stream** to `rtmp://192.168.0.11:1935/live/stream1`
2. **Server receiving stream** (check logs for "Stream started")
3. **Web viewer showing video** at `http://localhost:8080/viewer.html`
4. **API showing active streams** when you call `/api/streams`

## 🆘 Still No Stream?

If you're still not seeing a stream:

1. **Check camera web interface** for RTMP settings
2. **Verify camera model** supports RTMP push
3. **Try different stream names** (stream1, live, camera1, etc.)
4. **Check camera logs** for connection errors
5. **Test with VLC** to see if stream is working

## 📞 Support

If you need help:
1. Check camera web interface for RTMP settings
2. Verify network connectivity
3. Test with different stream names
4. Check server logs for errors

---

**Current Configuration:**
- Camera IP: `192.168.0.10`
- RTMP Server: `192.168.0.11:1935`
- Stream URL: `rtmp://192.168.0.11:1935/live/stream1`
- Viewer: `http://localhost:8080/viewer.html` 