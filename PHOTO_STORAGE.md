# Photo Storage System

## Overview
Photos are now saved to the file system instead of being stored as base64 strings in the database. This improves performance and reduces database size.

## File Structure
```
parkingMIS/
├── public/
│   └── uploads/
│       └── photos/          # Photo storage directory
├── photo-server.cjs         # Photo upload server
├── start-servers.sh         # Script to start both servers
└── src/
    └── utils/
        └── photoUtils.js    # Photo utility functions
```

## How It Works

### 1. Photo Capture
- Photos are captured from webcams and IP camera
- Converted to base64 data URLs
- Sent to photo upload server

### 2. File Storage
- Photos are saved to `public/uploads/photos/`
- Unique filenames with timestamps
- Organized by camera type:
  - `camera1_*` - Camera 1 photos
  - `camera2_*` - Camera 2 photos  
  - `ipcamera_*` - IP camera photos

### 3. Database Storage
- Only file paths are stored in database
- File paths format: `filename.jpg`
- Photos can be accessed via `/uploads/photos/filename.jpg`

## Starting the Servers

### Option 1: Use the script
```bash
./start-servers.sh
```

### Option 2: Start manually
```bash
# Terminal 1: Photo Server
node photo-server.cjs

# Terminal 2: Development Server  
npm run dev
```

## API Endpoints

### Upload Photo
```
POST /api/photos/save
Content-Type: multipart/form-data
Body: photo file
```

### Get Photo
```
GET /api/photos/:filename
```

### List Photos
```
GET /api/photos
```

## File Naming Convention
- `camera1_1234567890_abc123.png` - Camera 1 photo
- `camera2_1234567890_def456.png` - Camera 2 photo
- `ipcamera_1234567890_ghi789.jpg` - IP camera photo

## Benefits
- ✅ **Faster database queries**
- ✅ **Reduced database size**
- ✅ **Better performance**
- ✅ **Easier backup/restore**
- ✅ **Direct file access**

## Database Schema Update
The database now stores file paths instead of base64 data:
```sql
parking table:
- in_photo_1 (VARCHAR) - Camera 1 file path
- in_photo_2 (VARCHAR) - Camera 2 file path
- in_photo_ip (VARCHAR) - IP camera file path
```

## Accessing Photos
Photos can be accessed via:
- **Web URL**: `https://your-domain.com/uploads/photos/filename.jpg`
- **Local URL**: `http://localhost:3001/api/photos/filename`
- **File System**: `public/uploads/photos/filename.jpg` 