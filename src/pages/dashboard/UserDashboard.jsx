import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useParkingSessions } from '../../hooks/useParkingSessions';
import { useCarTypes } from '../../hooks/useCarTypes';
import { useFees } from '../../hooks/useFees';
import { useParking } from '../../hooks/useParking';
import CarExitTab from '../../components/CarExitTab';
import { saveCarEntryPhotos } from '../../utils/photoUtils';

/**
 * User Dashboard Component - Exact replica of exit user layout
 * Matches the Persian/Dari interface for user_type = 2
 */
const UserDashboard = () => {
  const { user, logout } = useAuth();
  const { sessions, loading, error } = useParkingSessions();
  const [activeTab, setActiveTab] = useState('ورودی');
  
  // Auto-switch to appropriate tab based on user type
  useEffect(() => {
    if (user) {
      console.log('Current user type:', user.user_type);
      console.log('Current active tab:', activeTab);
      
      // If user is type 2 (IN_CAR_USER), they can only access ورودی and گزارشات
      if (user.user_type === 2 && activeTab === 'خروجی') {
        console.log('User type 2 detected, switching from خروجی to ورودی');
        setActiveTab('ورودی');
      }
      // If user is type 3 (OUT_CAR_USER), they can only access خروجی and گزارشات
      else if (user.user_type === 3 && activeTab === 'ورودی') {
        console.log('User type 3 detected, switching from ورودی to خروجی');
        setActiveTab('خروجی');
      }
    }
  }, [user, activeTab]);
  const [cameraType, setCameraType] = useState('کمره 1');
  const [doorControl, setDoorControl] = useState('1');
  const videoRef1 = useRef(null);
  const videoRef2 = useRef(null);
  const videoRefIP = useRef(null); // IP camera reference
  const videoRefRTMP = useRef(null); // RTMP stream reference
  const carTypeInputRef = useRef(null);
  const [stream1, setStream1] = useState(null);
  const [stream2, setStream2] = useState(null);
  const [ipCameraUrl, setIpCameraUrl] = useState('/ipcamera/'); // Proxied IP camera URL
  const [ipCameraStatus, setIpCameraStatus] = useState('disconnected'); // IP camera status
  const [rtmpStreamUrl, setRtmpStreamUrl] = useState('http://192.168.0.11:8080/hls/stream1.m3u8'); // RTMP stream URL
  const [rtmpStreamStatus, setRtmpStreamStatus] = useState('disconnected'); // RTMP stream status
  const [cameraStatus, setCameraStatus] = useState('initializing'); // 'initializing', 'connected', 'error'

  const { carTypes, loading: carTypesLoading } = useCarTypes();
  const { fees, loading: feesLoading } = useFees();
  const { saveCarEntry, findByCode, saveCarExit, ignorePayment } = useParking();

  // Form state
  const [plateNumber, setPlateNumber] = useState('');
  const [carType, setCarType] = useState('');
  const [parkingTypeId, setParkingTypeId] = useState('1');
  const [inPhoto1, setInPhoto1] = useState(null);
  const [inPhoto2, setInPhoto2] = useState(null);
  const [inPhotoIP, setInPhotoIP] = useState(null); // IP camera photo
  const [photosCaptured, setPhotosCaptured] = useState(false);
  const [entryLoading, setEntryLoading] = useState(false);
  const [entryError, setEntryError] = useState('');
  const [entrySuccess, setEntrySuccess] = useState('');

  // Persian car type shortcut values mapped to backend IDs
  const persianShortcuts = [
    { key: '1', persianValue: 'تکسی', id: 1 },
    { key: '2', persianValue: 'شخصی', id: 2 },
    { key: '3', persianValue: 'سایر', id: 3 }
  ];

  // Map Persian input to backend car_type_id
  const mapPersianToId = (persianValue) => {
    const shortcut = persianShortcuts.find(s => s.persianValue === persianValue);
    return shortcut ? shortcut.id : null;
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only handle shortcuts when entry tab is active
      if (activeTab !== 'ورودی') return;
      
      
      // Car type shortcuts (Shift + number)
      if (e.shiftKey) {
        if (e.code === 'Numpad1' || e.key === '1') {
          setCarType('تکسی');
          e.preventDefault();
        } else if (e.code === 'Numpad2' || e.key === '2') {
          setCarType('شخصی');
          e.preventDefault();
        } else if (e.code === 'Numpad3' || e.key === '3') {
          setCarType('سایر');
          e.preventDefault();
        }
      }
      
      // Enter key - auto capture photos and submit
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        
        // First Enter: Capture photos if not already captured
        if (!photosCaptured) {
          // Capture IP camera snapshot for photo 1
          captureIframeScreenshot();
          // Capture webcam for photo 2
          capturePhoto(setInPhoto2, videoRef2);
          // Capture IP camera placeholder for photo 3
          captureIPPhoto();
          setPhotosCaptured(true);
          
          // Show feedback
          setEntrySuccess('عکس‌ها گرفته شد. Enter را دوباره فشار دهید تا ثبت شود.');
          setTimeout(() => setEntrySuccess(''), 2000);
        } 
        // Second Enter: Submit form
        else {
          handleEntrySubmit();
        }
      }
    };
    
    // Add global event listener
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, plateNumber, carType, parkingTypeId, inPhoto1, inPhoto2, photosCaptured]);

  // Photo capture
  const capturePhoto = async (setPhoto, videoRef) => {
    if (!videoRef.current) {
      return;
    }
    
    try {
      
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      
      
      // Convert to base64 for immediate display
      const dataURL = canvas.toDataURL('image/png');
      setPhoto(dataURL);
      
      // Also save to file system
      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            const formData = new FormData();
            const filename = `camera_${Date.now()}.png`;
            formData.append('photo', blob, filename);
            
            
            const response = await fetch('/api/photos/save', {
              method: 'POST',
              body: formData,
              // Add timeout and better error handling
              signal: AbortSignal.timeout(10000) // 10 second timeout
            });
            
            
            if (response.ok) {
              const result = await response.json();
            } else {
              const errorText = await response.text();
            }
          } catch (error) {
            console.error('Error saving camera photo:', error);
            // Don't show error to user for photo saving failures
          }
        } else {
        }
      }, 'image/png');
      
    } catch (error) {
    }
  };

  const captureIframeScreenshot = async () => {
    try {
      console.log('Attempting to capture IP camera snapshot...');
      
      const snapshotUrl = `http://localhost:4000/api/proxy/camera-snapshot?_t=${Date.now()}`;
      console.log('Snapshot URL:', snapshotUrl);
      
      const response = await fetch(snapshotUrl, {
        method: 'GET',
        headers: {
          'Accept': 'image/*'
        }
      });
      
      console.log('Camera response status:', response.status);
      console.log('Camera response ok:', response.ok);
      
      if (response.ok) {
        const blob = await response.blob();
        // Convert blob to base64 data URL for consistency
        const reader = new FileReader();
        reader.onloadend = () => {
          setInPhoto1(reader.result);
          setEntrySuccess('عکس کمره ۱ گرفته شد');
        };
        reader.readAsDataURL(blob);
        
        // Also save to file system
        const formData = new FormData();
        const filename = `ipcamera_snapshot_${Date.now()}.jpg`;
        formData.append('photo', blob, filename);
        
        try {
          const saveResponse = await fetch('/api/photos/save', {
            method: 'POST',
            body: formData,
            // Add timeout and better error handling
            signal: AbortSignal.timeout(10000) // 10 second timeout
          });
          
          if (saveResponse.ok) {
            const result = await saveResponse.json();
          } else {
            const errorText = await saveResponse.text();
          }
        } catch (error) {
          console.error('Error saving IP camera snapshot:', error);
          // Don't show error to user for photo saving failures
        }
      } else {
        console.error('Camera response not ok:', response.status, response.statusText);
        // Fallback to placeholder
        createFallbackIPPhoto();
        setEntryError('خطا در گرفتن عکس کمره ۱ - استفاده از عکس جایگزین');
      }
      
    } catch (error) {
      console.error('Error capturing IP camera snapshot:', error);
      // Fallback to placeholder
      createFallbackIPPhoto();
      setEntryError('خطا در گرفتن عکس کمره ۱ - استفاده از عکس جایگزین');
    }
  };

  const captureIPPhoto = async () => {
    try {
      
      // Since Ayrus camera doesn't expose standard streaming URLs,
      // we'll create a professional placeholder photo
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      canvas.width = 640;
      canvas.height = 480;
      
      
      // Create a professional camera placeholder
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, 640, 480);
      
      // Add camera branding
      ctx.fillStyle = '#3498db';
      ctx.font = 'bold 32px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('AYRUS', 320, 180);
      
      ctx.fillStyle = '#ecf0f1';
      ctx.font = 'bold 24px Arial';
      ctx.fillText('IP Camera', 320, 220);
      
      ctx.font = '16px Arial';
      ctx.fillText('192.168.0.10', 320, 250);
      
      // Add timestamp
      const now = new Date();
      const timestamp = now.toLocaleString('fa-IR');
      ctx.font = '14px Arial';
      ctx.fillText(timestamp, 320, 280);
      
      // Add camera icon
      ctx.fillStyle = '#3498db';
      ctx.beginPath();
      ctx.arc(320, 350, 30, 0, 2 * Math.PI);
      ctx.fill();
      
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(320, 350, 20, 0, 2 * Math.PI);
      ctx.fill();
      
      ctx.fillStyle = '#3498db';
      ctx.beginPath();
      ctx.arc(320, 350, 10, 0, 2 * Math.PI);
      ctx.fill();
      
      // Convert to base64 for immediate display
      const dataURL = canvas.toDataURL('image/jpeg', 0.9);
      setInPhotoIP(dataURL);
      
      // Also save to file system
      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            const formData = new FormData();
            const filename = `ipcamera_${Date.now()}.jpg`;
            formData.append('photo', blob, filename);
            
            
            const response = await fetch('/api/photos/save', {
              method: 'POST',
              body: formData,
              // Add timeout and better error handling
              signal: AbortSignal.timeout(10000) // 10 second timeout
            });
            
            
            if (response.ok) {
              const result = await response.json();
              setEntrySuccess('عکس کمره IP گرفته شد');
            } else {
              const errorText = await response.text();
            }
          } catch (error) {
            console.error('Error saving IP camera photo:', error);
            // Don't show error to user for photo saving failures
          }
        } else {
        }
      }, 'image/jpeg', 0.9);
      
    } catch (error) {
      setEntryError('خطا در گرفتن عکس کمره IP');
    }
  };

  const createFallbackIPPhoto = () => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      canvas.width = 640;
      canvas.height = 480;
      
      // Create a professional camera placeholder
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, 640, 480);
      
      // Add camera branding
      ctx.fillStyle = '#3498db';
      ctx.font = 'bold 32px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('AYRUS', 320, 180);
      
      ctx.fillStyle = '#ecf0f1';
      ctx.font = 'bold 24px Arial';
      ctx.fillText('IP Camera', 320, 220);
      
      ctx.font = '16px Arial';
      ctx.fillText('192.168.0.10', 320, 250);
      
      // Add timestamp
      const now = new Date();
      const timestamp = now.toLocaleString('fa-IR');
      ctx.font = '14px Arial';
      ctx.fillText(timestamp, 320, 280);
      
      // Add camera icon
      ctx.fillStyle = '#3498db';
      ctx.beginPath();
      ctx.arc(320, 350, 30, 0, 2 * Math.PI);
      ctx.fill();
      
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(320, 350, 20, 0, 2 * Math.PI);
      ctx.fill();
      
      ctx.fillStyle = '#3498db';
      ctx.beginPath();
      ctx.arc(320, 350, 10, 0, 2 * Math.PI);
      ctx.fill();
      
      canvas.toBlob((blob) => {
        if (blob) {
          setInPhotoIP(blob);
          setEntrySuccess('عکس کمره IP ایجاد شد');
        }
      }, 'image/jpeg', 0.9);
      
    } catch (error) {
      setEntryError('خطا در ایجاد عکس کمره IP');
    }
  };

  // Parking types from fees
  const parkingTypes = Array.from(new Set(fees.map(f => f.parkingTypeId))).map(id => {
    const fee = fees.find(f => f.parkingTypeId === id);
    return { id, name: fee?.parkingTypeName || `پارکینگ ${id}` };
  });

  // Print receipt function
  const printReceipt = (carData) => {
    // Debug: Log the carData structure
    console.log('printReceipt called with carData:', carData);
    
    // Get car type name and fee
    const carTypeName = carType;
    const carTypeFee = fees.find(f => f.carTypeId === carData.car_type_id)?.fee || 50; // Default 50 AFG for taxi
    
    // Create ESC/POS commands for thermal printer
    const createReceipt = () => {
      const commands = [];
      
      // Initialize printer
      commands.push('\x1B\x40'); // Initialize printer
      commands.push('\x1B\x61\x01'); // Center alignment
      
      // Header
      commands.push('\x1B\x21\x10'); // Double height
      commands.push('سیستم پارکینگ\n');
      commands.push('\x1B\x21\x00'); // Normal height
      commands.push('Parking Management System\n');
      commands.push(`${new Date().toLocaleDateString('fa-IR')}\n`);
      commands.push('\n');
      
      // Car details
      commands.push('\x1B\x61\x00'); // Left alignment
      commands.push(`کد پارکینگ: ${carData.code}\n`);
      commands.push(`نوع موتر: ${carTypeName}\n`);
      commands.push(`شماره پلیت: ${carData.plate_number}\n`);
      commands.push(`زمان ورود: ${new Date(carData.created_at).toLocaleString('fa-IR')}\n`);
      commands.push('\n');
      
      // Rate information
      commands.push('\x1B\x61\x01'); // Center alignment
      commands.push('نرخ پارکینگ\n');
      commands.push(`${carTypeName}: ${carTypeFee} افغانی / ساعت\n`);
      commands.push('* نرخ بر اساس نوع موتر محاسبه می‌شود\n');
      commands.push('\n');
      
      // Warning
      commands.push('⚠️ این رسید را نگه دارید\n');
      commands.push('Keep this receipt safe\n');
      commands.push('\n');
      
      // QR Code placeholder
      commands.push('[QR Code: ' + carData.code + ']\n');
      commands.push('\n');
      
      // Footer
      commands.push('با تشکر از انتخاب ما\n');
      commands.push('Thank you for choosing us\n');
      commands.push(`${new Date().toLocaleTimeString('fa-IR')}\n`);
      commands.push('\n\n\n'); // Feed paper
      commands.push('\x1B\x69'); // Cut paper
      
      return commands.join('');
    };
    
    // Method 1: Direct network printing (if printer supports raw TCP)
    const printToNetworkPrinter = async () => {
      try {
        const printerIP = '192.168.1.100'; // Replace with your printer IP
        const printerPort = 9100; // Default ESC/POS port
        
        const response = await fetch(`http://${printerIP}:${printerPort}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
          },
          body: createReceipt(),
        });
        
        if (response.ok) {
        } else {
          throw new Error('Network printing failed');
        }
      } catch (error) {
        // Fallback to browser printing
        fallbackPrint();
      }
    };
    
    // Method 2: Fallback to browser printing
    const fallbackPrint = () => {
      // Debug: Log the carData structure
      console.log('Print function carData:', carData);
      console.log('Current carType state:', carType);
      
      // Safely extract data with fallbacks
      const code = carData?.code || carData?.id || 'N/A';
      const createdAt = carData?.created_at || carData?.createdAt || new Date().toISOString();
      const plateNumber = carData?.plate_number || carData?.plateNumber || 'N/A';
      const carTypeName = carType || 'نامشخص'; // Get car type from component state
      
      console.log('Extracted data for printing:', { code, createdAt, plateNumber, carTypeName });
      
      // Test if the data is valid
      if (!code || code === 'N/A') {
        console.error('Invalid code for printing:', code);
        alert('خطا در داده‌های چاپ - کد نامعتبر است');
        return;
      }
      
      if (!carTypeName || carTypeName === 'نامشخص') {
        console.error('Invalid car type for printing:', carTypeName);
        alert('خطا در داده‌های چاپ - نوع موتر نامعتبر است');
        return;
      }
      
      const receiptWindow = window.open('', '_blank', 'width=400,height=700');
      
      if (!receiptWindow) {
        console.error('Failed to open print window - popup blocked?');
        alert('لطفاً popup blocker را غیرفعال کنید تا رسید چاپ شود');
        return;
      }
      
      // Create a simpler, more reliable receipt content
      // Create a receipt with barcode functionality
      const receiptContent = `
<!DOCTYPE html>
<html lang="en" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Parking Receipt</title>
    <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
            direction: rtl;
        }
        .container {
            max-width: 400px;
            margin: 0 auto;
            background: white;
            padding: 15px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        .receipt {
            text-align: center;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            line-height: 1.4;
        }
        .header {
            margin-bottom: 15px;
            padding-bottom: 10px;
        }
        .header-logo {
            max-width: 60px;
            max-height: 60px;
            object-fit: contain;
        }
        .header-text {
            text-align: center;
            flex: 1;
        }
        .header-text .title {
            font-size: 18px;
            font-weight: bold;
        }
        .header-text .subtitle {
            font-size: 16px;
            font-weight: bold;
        }
        .details {
            text-align: right;
            font-size: 14px;
            border: 1px solid #000;
            padding: 10px;
          
        }
        .details div {
            margin: 3px 0;
        }
        .barcode-section {
            border: 1px solid #000;
            padding: 10px;
            text-align: center;
        }
        .message {
            border: 1px solid #000;
            padding: 5px;
            margin: 0 0;
            font-size: 12px;
            text-align: right;
        }
        .footer {
            font-size: 10px;
            text-align: center;
        }
        @media print {
            body, html {
                background: white !important;
                margin: 0 !important;
                padding: 0 !important;
            }
            .container {
                all: unset;
                display: block;
                margin: 0;
                padding: 0;
                background: none;
                box-shadow: none;
                border: none;
            }
            .receipt {
                font-size: 10px;
            }
            .header-logo {
                max-width: 40px;
                max-height: 40px;
            }
            .header-text .title {
                font-size: 14px;
            }
            .header-text .subtitle {
                font-size: 12px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="receipt">
            <div class="header">
                <div style="display: flex; align-items: center; justify-content: space-between;">
                    <img src="/src/assets/images/receiptlogo2 (1).png" alt="Logo 1" class="header-logo" onerror="this.style.display='none'">
                    <div class="header-text">
                        <div class="title">مشارکت عامه</div>
                        <div class="subtitle">شرکت ساختمانی رفا شاهین</div>
                    </div>
                    <img src="/src/assets/images/receiptlogo2 (2).png" alt="Logo 2" class="header-logo" onerror="this.style.display='none'">
                </div>
            </div>
            <div class="details">
                <div><strong>تاریخ: ${new Date().toLocaleDateString('fa-IR')}</strong></div>
                <div><strong>زمان: ${(() => {
                    const now = new Date();
                    const hours = now.getHours();
                    const minutes = now.getMinutes();
                    const ampm = hours < 12 ? 'قبل از ظهر' : 'بعد از ظهر';
                    const displayHours = hours % 12 || 12;
                    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
                })()}</strong></div>
                <div><strong>نوع موتر: ${carTypeName}</strong></div>
            </div>
            <div class="barcode-section">
                <svg id="barcode"></svg>
                <p style="margin: 5px 0; font-size: 12px; font-weight: 700;">www.refahshaheen.com</p>
            </div>
            <div class="message">
                <p style="margin: 0; font-weight: bold; font-size: 12px;">از یک دقیقه الی دو ساعت (50 افغانی) بعد از دو ساعت از یک دقیقه ساعت وار( 50 افغانی) چارچ میشود. بدون تکت اجازه خروج داده نمیشود</p>
                <p style="margin: 5px 0 0 0; font-size: 10px; text-align: center;">Developed By : www.ariadelta.af</p>
            </div>
        </div>
    </div>
    <script>
        console.log('Receipt loaded successfully');
        console.log('Code: ${code}');
        console.log('CarType: ${carTypeName}');
        console.log('Current Date: ${new Date().toLocaleDateString('fa-IR')}');
        console.log('Current Time: ${new Date().toLocaleTimeString('fa-IR')}');
        
        window.onload = function () {
            try {
                if (typeof JsBarcode !== 'undefined') {
                    console.log('JsBarcode library found');
                    JsBarcode("#barcode", "${code}", {
                        format: "CODE128",
                        width: 2,
                        height: 40,
                        displayValue: true,
                        fontSize: 12,
                        margin: 0
                    });
                    console.log('Barcode generated successfully for code:', "${code}");
                } else {
                    console.error('JsBarcode library not loaded');
                    document.getElementById('barcode').innerHTML = '<text x="50%" y="50%" text-anchor="middle" font-size="12">Barcode: ${code}</text>';
                }
                
                setTimeout(function () { 
                    console.log('Triggering print...');
                    window.print(); 
                }, 1000);
            } catch (error) {
                console.error('Error generating barcode:', error);
                document.getElementById('barcode').innerHTML = '<text x="50%" y="50%" text-anchor="middle" font-size="12">Barcode: ${code}</text>';
                setTimeout(function () { window.print(); }, 1000);
            }
        }
    </script>
</body>
</html>`;
      receiptWindow.document.write(receiptContent);
      receiptWindow.document.close();
    };
    
    // Try network printing first, fallback to browser printing
    printToNetworkPrinter();
  };

  // Handle car entry submit
  const handleEntrySubmit = async (e) => {
    if (e) e.preventDefault();
    setEntryLoading(true);
    setEntryError('');
    setEntrySuccess('');

    // Always take both snapshots before submitting
    try {
      await Promise.all([
        captureIframeScreenshot(),
        capturePhoto(setInPhoto2, videoRef2)
      ]);
      // Small delay to ensure state updates
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (err) {
      setEntryError('خطا در گرفتن عکس‌ها');
      setEntryLoading(false);
      return;
    }

    // Map Persian input to backend car_type_id
    const carTypeId = mapPersianToId(carType);
    const parsedParkingTypeId = Number(parkingTypeId) || Number(fees?.find(f => f.parkingTypeId)?.parkingTypeId) || 1
    
    if (!carTypeId) {
      setEntryError('نوع موتر وارد شده معتبر نیست. لطفاً یکی از گزینه‌های موجود را وارد کنید.');
      setEntryLoading(false);
      return;
    }
    
    if (!parkingTypeId) {
      setEntryError('لطفاً نوع پارکینگ را انتخاب کنید.');
      setEntryLoading(false);
      return;
    }
    
    // Ensure photos are captured
    if (!inPhoto1 || !inPhoto2) {
      setEntryError('لطفاً هر دو عکس را بگیرید.');
      setEntryLoading(false);
      return;
    }
    
    try {
      // Photos are already saved to files during capture
      
      // Ensure we have valid data before sending
      const entryData = {
        plate_number: plateNumber || 'N/A',
        car_type_id: carTypeId,
        parking_type_id: parsedParkingTypeId,
        in_photo_1: inPhoto1 || '',
        in_photo_2: inPhoto2 || '',
        in_photo_ip: inPhotoIP || '',
        bill_status: false,
        in_remark: 'ورود خودرو',
      };
      
      
      const response = await saveCarEntry({
        plate_number: plateNumber,
        car_type_id: carTypeId,
        parking_type_id: parkingTypeId,
        in_photo_1: inPhoto1 || '',
        in_photo_2: inPhoto2 || '',
        in_photo_ip: inPhotoIP || '',
        bill_status: false,
        in_remark: 'ورود خودرو',
        created_by: user?.id || 1
      });
      
      setEntrySuccess('ورود خودرو با موفقیت ثبت شد');
      
      // Debug: Log the response structure
      console.log('API Response for printing:', response);
      
      // Print receipt after successful entry
      if (response && response.data) {
        console.log('Printing with response.data:', response.data);
        printReceipt(response.data);
      } else if (response) {
        console.log('Printing with response:', response);
        printReceipt(response);
      } else {
        console.log('No response data for printing');
        // Create a mock response for testing
        const mockData = {
          code: `PARK${Date.now()}`,
          plate_number: plateNumber || 'N/A',
          created_at: new Date().toISOString(),
          car_type_id: mapPersianToId(carType)
        };
        console.log('Using mock data for printing:', mockData);
        printReceipt(mockData);
      }
      
      setPlateNumber('');
      setCarType('');
      setParkingTypeId('1');
      setInPhoto1(null);
      setInPhoto2(null);
      setInPhotoIP(null); // Reset IP camera photo
      setPhotosCaptured(false);
    } catch (err) {
      setEntryError(err.message || 'خطا در ثبت ورود خودرو');
    } finally {
      setEntryLoading(false);
    }
  };

  useEffect(() => {
    const startStreams = async () => {
      try {
        setCameraStatus('initializing');
        
        // Check if MediaDevices API is supported
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          alert('مرورگر شما از دوربین پشتیبانی نمی‌کند. لطفاً از مرورگر جدیدتری استفاده کنید.');
          setCameraStatus('error');
          return;
        }
        
        // Check if we're on HTTPS or local development
        const isLocalDevelopment = location.hostname === 'localhost' || 
                                 location.hostname === '127.0.0.1' ||
                                 location.hostname.startsWith('192.168.') ||
                                 location.hostname.startsWith('10.') ||
                                 location.hostname.startsWith('172.');
        
        if (location.protocol !== 'https:' && !isLocalDevelopment) {
          alert('برای دسترسی به دوربین در شبکه‌های عمومی، لطفاً از HTTPS استفاده کنید.');
          setCameraStatus('error');
          return;
        }
        
        // Request camera permissions explicitly
        const initialStream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: false 
        });
        
        // Stop the initial stream
        initialStream.getTracks().forEach(track => track.stop());
        
        // Get available video devices
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        
        
        if (videoDevices.length === 0) {
          alert('دوربین یافت نشد. لطفاً دوربین را متصل کنید.');
          setCameraStatus('error');
          return;
        }
        
        // Try to get different camera streams
        let stream1, stream2;
        
        try {
          // First camera - try specific device if available
        const constraints1 = { 
          video: { 
            deviceId: videoDevices[0]?.deviceId ? { exact: videoDevices[0].deviceId } : undefined,
            width: { ideal: 640 },
            height: { ideal: 480 }
          } 
        };
        
          stream1 = await navigator.mediaDevices.getUserMedia(constraints1);
        } catch (error) {
          // Fallback to any available camera
          stream1 = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } 
          });
        }
        
        try {
          // Second camera - try different device if available
          if (videoDevices.length > 1) {
        const constraints2 = { 
          video: { 
            deviceId: videoDevices[1]?.deviceId ? { exact: videoDevices[1].deviceId } : undefined,
            width: { ideal: 640 },
            height: { ideal: 480 }
          } 
        };
        
            stream2 = await navigator.mediaDevices.getUserMedia(constraints2);
          } else {
            // Use same camera with different constraints for second stream
            stream2 = await navigator.mediaDevices.getUserMedia({ 
              video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } } 
            });
          }
        } catch (error) {
          // Use same stream for both cameras if second camera fails
          stream2 = stream1;
        }
        
        setStream1(stream1);
        setStream2(stream2);
        
        // Set video sources
        if (videoRef1.current) {
          videoRef1.current.srcObject = stream1;
          videoRef1.current.onloadedmetadata = () => {
          };
        }
        
        if (videoRef2.current) {
          videoRef2.current.srcObject = stream2;
          videoRef2.current.onloadedmetadata = () => {
          };
        }
        
        // Initialize IP camera
        if (videoRefIP.current) {
          // Try different IP camera URLs
          const ipCameraUrls = [
            'http://192.168.1.8:80',
            'http://192.168.1.8:8080',
            'http://192.168.1.8:8000',
            'http://192.168.1.8:554',
            'http://192.168.1.8:37777'
          ];
          
          const tryIpCamera = async () => {
            setIpCameraStatus('connecting');
            for (const url of ipCameraUrls) {
              try {
                const response = await fetch(url, { 
                  method: 'HEAD',
                  mode: 'no-cors' // Try to avoid CORS issues
                });
                setIpCameraUrl(url);
                setIpCameraStatus('connected');
                break;
              } catch (error) {
                setIpCameraStatus('error');
              }
            }
          };
          
          tryIpCamera();
        }
        
        setCameraStatus('connected');
        
      } catch (error) {
        setCameraStatus('error');
        
        // Show user-friendly error message
        if (error.name === 'NotAllowedError') {
          alert('لطفاً اجازه دسترسی به دوربین را بدهید تا سیستم کار کند.');
        } else if (error.name === 'NotFoundError') {
          alert('دوربین یافت نشد. لطفاً دوربین را متصل کنید.');
        } else if (error.name === 'NotSupportedError') {
          alert('مرورگر شما از دوربین پشتیبانی نمی‌کند.');
        } else {
          alert('خطا در دسترسی به دوربین: ' + error.message);
        }
      }
    };
    
    startStreams();
    
    return () => {
      // Stop webcam streams on unmount
      if (stream1) {
        stream1.getTracks().forEach(track => track.stop());
      }
      if (stream2) {
        stream2.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Manual camera restart function
  const restartCameras = async () => {
    // Check if MediaDevices API is supported
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('مرورگر شما از دوربین پشتیبانی نمی‌کند. لطفاً از مرورگر جدیدتری استفاده کنید.');
      setCameraStatus('error');
      return;
    }

    // Stop existing streams
    if (stream1) {
      stream1.getTracks().forEach(track => track.stop());
    }
    if (stream2) {
      stream2.getTracks().forEach(track => track.stop());
    }
    
    // Clear video sources
    if (videoRef1.current) videoRef1.current.srcObject = null;
    if (videoRef2.current) videoRef2.current.srcObject = null;
    
    // Restart streams
    const startStreams = async () => {
      try {
        setCameraStatus('initializing');
        
        // Check if we're on HTTPS or local development
        const isLocalDevelopment = location.hostname === 'localhost' || 
                                 location.hostname === '127.0.0.1' ||
                                 location.hostname.startsWith('192.168.') ||
                                 location.hostname.startsWith('10.') ||
                                 location.hostname.startsWith('172.');
        
        if (location.protocol !== 'https:' && !isLocalDevelopment) {
          alert('برای دسترسی به دوربین در شبکه‌های عمومی، لطفاً از HTTPS استفاده کنید.');
          setCameraStatus('error');
          return;
        }
        
        // Get available video devices
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        
        if (videoDevices.length === 0) {
          alert('دوربین یافت نشد. لطفاً دوربین را متصل کنید.');
          setCameraStatus('error');
          return;
        }
        
        // Start streams
          const stream1 = await navigator.mediaDevices.getUserMedia({ 
          video: { width: { ideal: 640 }, height: { ideal: 480 } } 
          });
        
        let stream2;
        try {
          stream2 = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } } 
          });
        } catch (error) {
          stream2 = stream1; // Use same stream if second camera fails
        }
          
          setStream1(stream1);
          setStream2(stream2);
          
          if (videoRef1.current) videoRef1.current.srcObject = stream1;
          if (videoRef2.current) videoRef2.current.srcObject = stream2;
        
        setCameraStatus('connected');
        
      } catch (error) {
        setCameraStatus('error');
        
        // Show user-friendly error message
        if (error.name === 'NotAllowedError') {
          alert('لطفاً اجازه دسترسی به دوربین را بدهید تا سیستم کار کند.');
        } else if (error.name === 'NotFoundError') {
          alert('دوربین یافت نشد. لطفاً دوربین را متصل کنید.');
        } else if (error.name === 'NotSupportedError') {
          alert('مرورگر شما از دوربین پشتیبانی نمی‌کند.');
        } else {
          alert('خطا در دسترسی به دوربین: ' + error.message);
        }
      }
    };
    
    startStreams();
    };

  // Test RTMP stream connection
  const testRtmpStream = async () => {
    try {
      setRtmpStreamStatus('connecting');
      
      const urls = [
        'http://192.168.0.11:8080/hls/stream1.m3u8',
        'http://192.168.0.11:8080/live/stream1.flv',
        'http://192.168.0.11:8080/stat'
      ];
      
      for (const url of urls) {
        try {
          const response = await fetch(url, { 
            method: 'HEAD',
            mode: 'cors'
          });
          
          if (response.ok) {
            setRtmpStreamUrl(url);
            setRtmpStreamStatus('connected');
            setEntrySuccess(`RTMP stream متصل شد: ${url}`);
            return;
          }
        } catch (error) {
        }
      }
      
      setRtmpStreamStatus('error');
      setEntryError('RTMP stream متصل نشد');
      
    } catch (error) {
      setRtmpStreamStatus('error');
      setEntryError('خطا در تست RTMP stream');
    }
  };

  // Test IP camera connection
  const testIpCamera = async () => {
    const urls = [
      `${ipCameraUrl}video`,
      `${ipCameraUrl}stream`, 
      `${ipCameraUrl}live`,
      `${ipCameraUrl}mjpeg`,
      `${ipCameraUrl}snapshot`,
      `${ipCameraUrl}api/video`,
      `${ipCameraUrl}cgi-bin/video.cgi`,
      `${ipCameraUrl}cgi-bin/snapshot.cgi`,
      `${ipCameraUrl}videostream.cgi`,
      `${ipCameraUrl}mjpeg.cgi`,
      `${ipCameraUrl}image.jpg`,
      `${ipCameraUrl}image.jpeg`,
      `${ipCameraUrl}snapshot.jpg`,
      `${ipCameraUrl}snapshot.jpeg`,
      `${ipCameraUrl}live.jpg`,
      `${ipCameraUrl}live.jpeg`
    ];

    
    for (const url of urls) {
      try {
        const response = await fetch(url, { 
          method: 'HEAD',
          mode: 'cors'
        });
        
        if (response.ok || response.status === 200) {
          setIpCameraUrl(url.replace('/ipcamera/', '/ipcamera/'));
          setIpCameraStatus('connected');
          setEntrySuccess(`کمره IP متصل شد: ${url}`);
          return;
        }
      } catch (error) {
      }
    }
    
    setIpCameraStatus('error');
    setEntryError('هیچ URL استریم کمره IP پیدا نشد');
  };

  const testManualUrl = async () => {
    setIpCameraStatus('connecting');
    try {
      const response = await fetch(ipCameraUrl, { 
        method: 'HEAD',
        mode: 'cors'
      });
      
      if (response.ok || response.status === 200) {
        setIpCameraStatus('connected');
        setEntrySuccess('کمره IP قابل دسترسی است - عکس دستی ایجاد می‌شود');
      } else {
        setIpCameraStatus('error');
        setEntryError('کمره IP قابل دسترسی نیست');
      }
    } catch (error) {
      setIpCameraStatus('error');
      setEntryError('خطا در اتصال به کمره IP');
    }
  };

  // Filter sessions based on active tab
  const getFilteredSessions = () => {
    if (!sessions) return [];
    
    switch (activeTab) {
      case 'خروجی':
        return sessions.filter(session => session.status === '2'); // Completed
      case 'گزارشات':
        return sessions; // All sessions
      default:
        return sessions;
    }
  };

  const filteredSessions = getFilteredSessions();

  // Count notifications
  const newEntries = sessions?.filter(s => s.status === '1').length || 0;
  const newExits = sessions?.filter(s => s.status === '2').length || 0;
  const ignoredCars = 0; // Placeholder

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'rgba(0, 0, 0, 0.07)',
      fontFamily: 'Calibri',
      fontSize: '20px',
      lineHeight: '25px'
    }}>
      {/* Header */}
      <header style={{
        backgroundColor: '#0d6efd',
        color: 'black',
        padding: '8px 0',
        marginBottom: '24px',
        boxShadow: '0 1px 5px 0px black',
        zIndex: 1000
      }}>
        <div style={{ padding: '0 8px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            {/* Logo and Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img 
                src="/src/assets/images/logo.png" 
                alt="System Logo" 
                style={{ width: '50px', height: '55px' }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
              <h3 style={{
                padding: '24px 0 0 0',
                color: '#f8f9fa',
                fontSize: '32px',
                fontWeight: '500',
                margin: '0 0 8px 0'
              }}>
                سیستم مدیریت پارکینگ میدان هوایی کابل
              </h3>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {/* Refresh Button */}
              <button 
                style={{
                  backgroundColor: '#198754',
                  color: 'white',
                  padding: '4px 16px',
                  border: '1px solid #198754',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
                title="بارگذاری مجدد"
              >
                <i className="bi bi-arrow-clockwise"></i>
              </button>

              {/* Door Control */}
              <div style={{
                backgroundColor: '#f8f9fa',
                padding: '4px',
                border: '1px solid #f8f9fa',
                borderRadius: '6px',
                margin: '4px'
              }}>
                <select 
                  value={doorControl}
                  onChange={(e) => setDoorControl(e.target.value)}
                  style={{
                    backgroundColor: '#efefef',
                    border: '1px solid #767676',
                    padding: '0',
                    width: '183px',
                    height: '21px'
                  }}
                >
                  <option value="1">کنترل راه بند ( فعال )</option>
                  <option value="2">کنترل راهبند ( غیر فعال )</option>
                </select>
              </div>

              {/* Profile Button */}
              <button style={{
                backgroundColor: '#f8f9fa',
                padding: '4px',
                border: '1px solid #f8f9fa',
                borderRadius: '6px',
                margin: '4px',
                cursor: 'pointer'
              }}>
                پروفایل <i className="bi bi-person-circle"></i>
              </button>

              {/* Language Button */}
              <button style={{
                backgroundColor: '#f8f9fa',
                padding: '4px',
                border: '1px solid #f8f9fa',
                borderRadius: '6px',
                margin: '4px',
                cursor: 'pointer'
              }}>
                <span>فارسی</span>
                <i className="bi bi-translate"></i>
              </button>

              {/* Logout Button */}
              <button 
                onClick={logout}
                style={{
                  backgroundColor: '#dc3545',
                  color: 'white',
                  padding: '4px',
                  border: '1px solid #dc3545',
                  borderRadius: '6px',
                  margin: '4px',
                  cursor: 'pointer'
                }}
                title="خارج شدن از سیستم"
              >
                خارج شدن از سیستم <i className="bi bi-power"></i>
              </button>
            </div>
          </div>

          {/* User Info */}
          <div style={{
            margin: '0',
            padding: '4px',
            width: '100%',
            textAlign:'left'
          }}>
            <span style={{
              backgroundColor: '#198754',
              color: 'white',
              padding: '5.25px 9.75px',
              borderRadius: '6px',
              boxShadow: '0 8px 16px 0px rgba(0, 0, 0, 0.15)',
              margin: '8px',
              fontSize: '15px',
              fontWeight: '700'
            }}>
              {user?.name || 'Bakht Wazir'} <i className="bi bi-person-circle"></i>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div style={{ padding: '0 0 0 0' , height:'100vh'}}>
        {/* Tab Navigation - move to top */}
        <div style={{ display: 'flex', justifyContent: 'space-between', margin: '0 20px', alignItems: 'center' }}>
          {/* Right group: original 3 buttons */}
          <div style={{ display: 'flex' }}>
            {/* ورودی button - hide for user_type 3 (OUT_CAR_USER) */}
            {user?.user_type !== 3 && (
              <button onClick={() => setActiveTab('ورودی')} style={{ margin: '0 2px', background: activeTab === 'ورودی' ? '#0d6efd' : 'white', color: activeTab === 'ورودی' ? 'white' : '#0d6efd', border: '1px solid #0d6efd', borderRadius: 3, padding: '3px 8px', fontSize: '12px', fontWeight: 600 }}>ورودی</button>
            )}
            {/* خروجی button - hide for user_type 2 (IN_CAR_USER) */}
            {user?.user_type !== 2 && (
              <button onClick={() => setActiveTab('خروجی')} style={{ margin: '0 2px', background: activeTab === 'خروجی' ? '#0d6efd' : 'white', color: activeTab === 'خروجی' ? 'white' : '#0d6efd', border: '1px solid #0d6efd', borderRadius: 3, padding: '3px 8px', fontSize: '12px', fontWeight: 600 }}>خروجی</button>
            )}
            <button onClick={() => setActiveTab('گزارشات')} style={{ margin: '0 2px', background: activeTab === 'گزارشات' ? '#0d6efd' : 'white', color: activeTab === 'گزارشات' ? 'white' : '#0d6efd', border: '1px solid #0d6efd', borderRadius: 3, padding: '3px 8px', fontSize: '12px', fontWeight: 600 }}>گزارشات</button>
          </div>
          {/* Left group: new 3 buttons + yellow button */}
          <div style={{ display: 'flex' }}>
            <button style={{ margin: '0 2px', background: 'transparent', color: '#0d6efd', border: '1px solid #0d6efd', borderRadius: 3, padding: '3px 8px', fontSize: '12px', fontWeight: 600 }}>موتر های تازه وارد شده</button>
            <button style={{ margin: '0 2px', background: 'transparent', color: '#0d6efd', border: '1px solid #0d6efd', borderRadius: 3, padding: '3px 8px', fontSize: '12px', fontWeight: 600 }}>موتر های تازه خارج شده</button>
            <button style={{ margin: '0 2px', background: 'transparent', color: '#0d6efd', border: '1px solid #0d6efd', borderRadius: 3, padding: '3px 8px', fontSize: '12px', fontWeight: 600 }}>موتر های صرف نظر شده</button>
            <button
              style={{
                backgroundColor: '#ffc107',
                color: '#212529',
                border: '2px solid #ffb300',
                borderRadius: '4px',
                padding: '3px 8px',
                fontSize: '12px',
                fontWeight: 700,
                margin: '0 2px',
                display: 'inline-block',
                boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
              }}
            >
              تنضیم مجدد  کمره
            </button>
          </div>
        </div>
        {/* Tab Content - right aligned */}
        <div style={{ width: '100%' }}>
          <div style={{  margin: '24px 100px', width: '100%', paddingInline:'100px', marginRight: 'auto' }}>
            {activeTab === 'ورودی' && (
              <div style={{ display: 'flex', alignItems:'center', flexDirection: 'row', gap: 32, width: '100%', marginTop: 8 }}>
                {/* Left: Captured Images */}
                <div style={{ minWidth: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
                  {/* Photo 1 - IP Camera */}
                  {inPhoto1 ? (
                    <img src={inPhoto1} alt="عکس ۱" style={{ width: 300, height: 220, borderRadius: 8, border: '2px solid #010203ff', marginBottom: 12, objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: 300, height: 220, borderRadius: 8, border: '2px solid #010203ff', marginBottom: 12, backgroundColor: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6c757d', fontSize: '14px' }}>
                      📷 عکس کمره اول
                    </div>
                  )}
                  
                  {/* Photo 2 - Video Camera */}
                  {inPhoto2 ? (
                    <img src={inPhoto2} alt="عکس ۲" style={{ width: 300, height: 220, borderRadius: 8, border: '2px solid #000000ff', marginBottom: 12, objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: 300, height: 220, borderRadius: 8, border: '2px solid #000000ff', marginBottom: 12, backgroundColor: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6c757d', fontSize: '14px' }}>
                      📷 عکس کمره دوم
                    </div>
                  )}
                </div>
                                {/* Center: Cameras */}
                <div style={{ width: '40%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
                  {/* Camera 1 - IP Camera (Top) */}
                  <div style={{ textAlign: 'center' }}>
                    <div style={{
                      width: 400,
                      height: 250,
                      overflow: 'hidden',
                      borderRadius: 8,
                      position: 'relative',
                    }}>
                      <div style={{
                        width: 700,
                        height: 550,
                        position: 'absolute',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transform: 'scale(0.4)',
                        transformOrigin: 'center center',
                        overflow: 'hidden',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%) scale(0.5)',
                      }}>
                        <iframe
                          src="https://192.168.1.108/cgi-bin/mjpg/video.cgi?channel=1&subtype=1"
                          style={{
                            borderRadius: 8,
                            border: '2px solid #000000ff',
                            display: 'block',
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                          }}
                          allow="autoplay; fullscreen"
                          title="Dahua Camera Stream"
                          scrolling="no"
                          frameBorder="0"
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Camera 2 - Video Camera (Bottom) */}
                  <div style={{ textAlign: 'center' }}>
                    <div style={{
                      width: 350,
                      height: 250,
                      overflow: 'hidden',
                      position: 'relative',
                    }}>
                      <video 
                        ref={videoRef2} 
                        autoPlay 
                        playsInline 
                        style={{ 
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }} 
                      />
                    </div>
                  </div>
                </div>
                {/* Right: Form */}
                <div style={{ width: '70%', minWidth: 0, minHeight: 400, border: '1.5px solid #000', borderRadius: '10px', boxShadow: '0 2px 8px rgba(13,110,253,0.08)', background: 'transparent', padding: 24 }}>
                  {/* Camera Status and Controls */}
                  <div style={{ margin: '8px 10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ 
                      padding: '2px 6px', 
                      borderRadius: '3px', 
                      fontSize: '9px',
                      backgroundColor: cameraStatus === 'connected' ? '#d4edda' : cameraStatus === 'error' ? '#f8d7da' : '#fff3cd',
                      color: cameraStatus === 'connected' ? '#155724' : cameraStatus === 'error' ? '#721c24' : '#856404',
                      border: `1px solid ${cameraStatus === 'connected' ? '#c3e6cb' : cameraStatus === 'error' ? '#f5c6cb' : '#ffeaa7'}`
                    }}>
                      {cameraStatus === 'connected' ? 'دوربین‌ها متصل' : 
                        cameraStatus === 'error' ? 'خطا در دوربین‌ها' : 
                        'در حال اتصال دوربین‌ها...'}
                    </div>
                  <button 
                      onClick={restartCameras}
                    style={{
                        backgroundColor: '#ffc107',
                        color: '#212529',
                        border: '2px solid #ffb300',
                        borderRadius: '3px',
                        padding: '2px 6px',
                        fontSize: '9px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        margin: 0
                      }}
                    >
                      تنضیم مجدد کمره
                  </button>
                  <button 
                      onClick={testIpCamera}
                    style={{
                        backgroundColor: '#17a2b8',
                        color: 'white',
                        border: '2px solid #17a2b8',
                        borderRadius: '3px',
                        padding: '2px 6px',
                        fontSize: '9px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        margin: 0
                      }}
                    >
                      تست کمره IP
                  </button>
                    <input 
                      type="text" 
                      value={ipCameraUrl}
                      onChange={(e) => setIpCameraUrl(e.target.value)}
                      placeholder="IP Camera URL"
                      style={{
                        padding: '2px 6px',
                        fontSize: '9px',
                        border: '1px solid #ccc',
                        borderRadius: '3px',
                        width: '100px',
                        margin: 0
                      }}
                    />
                </div>
                {/* Car Entry Form */}
                <div style={{ margin: '12px 0' }}>
                    <form onSubmit={handleEntrySubmit} style={{ width: '100%', margin: '0 10px', textAlign: 'right' }}>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ fontSize: '13px' }}>نوع موتر:</label>
                      <input 
                        ref={carTypeInputRef}
                        type="text" 
                        value={carType} 
                        onChange={e => setCarType(e.target.value)} 
                        required 
                        style={{ width: '100%', padding: 5, borderRadius: 5, border: '1px solid #ccc', fontSize: '13px' }}
                        placeholder="نوع موتر را وارد کنید"
                      />
                      <div style={{ fontSize: 10, color: '#888', marginTop: 2 }}>
                        <div style={{ marginTop: 4 }}>
                          {persianShortcuts.map(shortcut => (
                            <span
                              key={shortcut.id}
                              onClick={() => setCarType(shortcut.persianValue)}
                              style={{ display: 'inline-block', background: '#f1f1f1', borderRadius: 3, padding: '1px 5px', margin: '0 2px', cursor: 'pointer', border: '1px solid #ccc', fontSize: '11px' }}
                            >
                              {shortcut.persianValue}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ fontSize: '13px' }}>نوع پارکینگ:</label>
                      <select value={parkingTypeId} onChange={e => setParkingTypeId(e.target.value)} style={{ width: '100%', padding: 5, borderRadius: 5, border: '1px solid #ccc', fontSize: '13px' }}>
                        <option value="">انتخاب نوع پارکینگ</option>
                        {parkingTypes.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}
                      </select>
                    </div>
                    <div style={{ marginBottom: 10, display: 'flex', gap: 4 }}>
                      <button type="button" onClick={() => {
                        captureIframeScreenshot();
                        setPhotosCaptured(true);
                      }} style={{ flex: 1, fontSize: '13px', padding: '4px 0' }}>گرفتن عکس ۱</button>
                      <button type="button" onClick={() => {
                        capturePhoto(setInPhoto2, videoRef2);
                        setPhotosCaptured(true);
                      }} style={{ flex: 1, fontSize: '13px', padding: '4px 0' }}>گرفتن عکس ۲</button>
                    </div>
                      {/* Remove captured photo thumbnails from here */}
                      {/* ...rest of form... */}
                    {entryError && <div style={{ color: 'red', marginBottom: 6, fontSize: '12px' }}>{entryError}</div>}
                    {entrySuccess && <div style={{ color: 'green', marginBottom: 6, fontSize: '12px' }}>{entrySuccess}</div>}
                    <button type="submit" disabled={entryLoading} style={{ width: '100%', padding: 6, borderRadius: 5, background: '#0d6efd', color: 'white', border: 'none', fontWeight: 700, fontSize: '13px' }}>{entryLoading ? 'در حال ثبت...' : 'ثبت ورود'}</button>
                  </form>
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'خروجی' && <CarExitTab />}
            {activeTab === 'گزارشات' && (
              <div style={{ padding: '16px' }}>
                <h3>گزارشات پارکینگ</h3>
                <div style={{ marginTop: '16px' }}>
                  {filteredSessions.length > 0 ? (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f8f9fa' }}>
                          <th style={{ padding: 8, border: '1px solid #dee2e6' }}>کد</th>
                          <th style={{ padding: 8, border: '1px solid #dee2e6' }}>شماره پلیت</th>
                          <th style={{ padding: 8, border: '1px solid #dee2e6' }}>نوع موتر</th>
                          <th style={{ padding: 8, border: '1px solid #dee2e6' }}>وضعیت</th>
                          <th style={{ padding: 8, border: '1px solid #dee2e6' }}>تاریخ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSessions.map(session => (
                          <tr key={session.id}>
                            <td style={{ padding: 8, border: '1px solid #dee2e6' }}>{session.code}</td>
                            <td style={{ padding: 8, border: '1px solid #dee2e6' }}>{session.plate_number}</td>
                            <td style={{ padding: 8, border: '1px solid #dee2e6' }}>{session.type}</td>
                            <td style={{ padding: 8, border: '1px solid #dee2e6' }}>
                              {session.status === '1' ? 'پارکینگ' : session.status === '2' ? 'خارج شده' : 'نامشخص'}
                            </td>
                            <td style={{ padding: 8, border: '1px solid #dee2e6' }}>
                              {new Date(session.created_at).toLocaleString('fa-IR')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div style={{ textAlign: 'center', padding: 40, color: '#6c757d' }}>
                      هیچ گزارشی یافت نشد
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        
      </div>

      {/* Footer */}
      <footer style={{
        position: 'fixed',
        bottom: '0',
        width: '100%',
        backgroundColor: '#343a40',
        color: '#f8f9fa',
        textAlign: 'center',
        padding: '5px 0',
        fontSize: '20px',
        fontWeight: '300'
      }}>
        <div style={{
          fontSize: '16px',
          fontWeight: '500'
        }}>
          <span dir="ltr">
            Copyright © 2025 by{' '}
            <a 
              href="https://ariadelta.af" 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ color: '#f8f9fa' }}
              title="Aria Delta Consulting Group"
            >
              Aria Delta Consulting Group
            </a>
            {' '}All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
};

export default UserDashboard; 