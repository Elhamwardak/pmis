const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Enable CORS
app.use(cors());

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'public', 'uploads', 'photos');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Use the original filename or generate a unique one
    const filename = file.originalname || `photo_${Date.now()}.jpg`;
    cb(null, filename);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Photo upload endpoint
app.post('/api/photos/save', upload.single('photo'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No photo file provided' 
      });
    }

    const filePath = req.file.filename;
    
    console.log('Photo saved:', filePath);
    
    res.json({
      success: true,
      message: 'Photo saved successfully',
      filePath: filePath
    });
  } catch (error) {
    console.error('Error saving photo:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving photo',
      error: error.message
    });
  }
});

// Get photo endpoint
app.get('/api/photos/:filename', (req, res) => {
  const filename = req.params.filename;
  const photoPath = path.join(__dirname, 'public', 'uploads', 'photos', filename);
  
  if (fs.existsSync(photoPath)) {
    res.sendFile(photoPath);
  } else {
    res.status(404).json({ 
      success: false, 
      message: 'Photo not found' 
    });
  }
});

// List photos endpoint
app.get('/api/photos', (req, res) => {
  const uploadDir = path.join(__dirname, 'public', 'uploads', 'photos');
  
  if (!fs.existsSync(uploadDir)) {
    return res.json({ photos: [] });
  }
  
  fs.readdir(uploadDir, (err, files) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error reading photos directory' 
      });
    }
    
    const photos = files.filter(file => 
      /\.(jpg|jpeg|png|gif)$/i.test(file)
    );
    
    res.json({ photos });
  });
});

app.listen(PORT, () => {
  console.log(`Photo server running on http://localhost:${PORT}`);
  console.log(`Photos will be saved to: ${path.join(__dirname, 'public', 'uploads', 'photos')}`);
}); 