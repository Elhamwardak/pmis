/**
 * Direct XPrinter Printing Solution
 * This bypasses CUPS and sends ESC/POS commands directly to the XPrinter
 */

class DirectXPrinter {
  constructor() {
    this.device = null;
    this.isConnected = false;
  }

  // ESC/POS Commands
  static COMMANDS = {
    INIT: '\x1B\x40',           // Initialize printer
    ALIGN_LEFT: '\x1B\x61\x00', // Left alignment
    ALIGN_CENTER: '\x1B\x61\x01', // Center alignment
    ALIGN_RIGHT: '\x1B\x61\x02', // Right alignment
    BOLD_ON: '\x1B\x45\x01',    // Bold on
    BOLD_OFF: '\x1B\x45\x00',   // Bold off
    DOUBLE_HEIGHT: '\x1B\x21\x10', // Double height
    NORMAL_HEIGHT: '\x1B\x21\x00', // Normal height
    DOUBLE_WIDTH: '\x1B\x21\x20', // Double width
    NORMAL_WIDTH: '\x1B\x21\x00', // Normal width
    UNDERLINE_ON: '\x1B\x2D\x01', // Underline on
    UNDERLINE_OFF: '\x1B\x2D\x00', // Underline off
    FEED_LINE: '\x0A',           // Feed one line
    FEED_PAPER: '\x1B\x4A\x40',  // Feed paper
    CUT_PAPER: '\x1B\x69',       // Cut paper
    CUT_PARTIAL: '\x1B\x6D',     // Partial cut
    NEW_LINE: '\x0D\x0A'         // New line
  };

  // Connect to XPrinter via WebUSB
  async connect() {
    try {
      console.log('🔌 Connecting to XPrinter...');
      
      if (!navigator.usb) {
        console.error('❌ WebUSB not supported in this browser');
        return false;
      }

      // Request USB device
      this.device = await navigator.usb.requestDevice({
        filters: [
          { vendorId: 0x1fc9 }, // XPrinter vendor ID
          { vendorId: 0x0483 }, // Alternative XPrinter vendor ID
          { vendorId: 0x04b8 }, // Epson vendor ID (some XPrinters use this)
        ]
      });

      console.log('📱 Found device:', this.device.productName);
      
      // Open device
      await this.device.open();
      await this.device.selectConfiguration(1);
      await this.device.claimInterface(0);
      
      this.isConnected = true;
      console.log('✅ Connected to XPrinter');
      return true;
    } catch (error) {
      console.error('❌ Failed to connect to XPrinter:', error);
      return false;
    }
  }

  // Send data to printer
  async sendData(data) {
    if (!this.isConnected || !this.device) {
      console.error('❌ Not connected to XPrinter');
      return false;
    }

    try {
      // Convert string to Uint8Array
      const encoder = new TextEncoder();
      const dataArray = encoder.encode(data);
      
      // Send data to printer
      await this.device.transferOut(1, dataArray);
      
      console.log('✅ Data sent to XPrinter');
      return true;
    } catch (error) {
      console.error('❌ Failed to send data:', error);
      return false;
    }
  }

  // Print receipt
  async printReceipt(carData, carTypeName, carTypeFee) {
    try {
      console.log('🖨️ Printing receipt via direct XPrinter...');
      
      // Connect to printer
      const connected = await this.connect();
      if (!connected) {
        console.error('❌ Could not connect to XPrinter');
        return false;
      }

      // Create receipt content with ESC/POS commands
      const receipt = this.createReceipt(carData, carTypeName, carTypeFee);
      
      // Send to printer
      const success = await this.sendData(receipt);
      
      // Close connection
      if (this.device) {
        await this.device.close();
        this.isConnected = false;
      }
      
      return success;
    } catch (error) {
      console.error('❌ Print error:', error);
      return false;
    }
  }

  // Create receipt with ESC/POS commands
  createReceipt(carData, carTypeName, carTypeFee) {
    const cmd = DirectXPrinter.COMMANDS;
    
    let receipt = '';
    
    // Initialize printer
    receipt += cmd.INIT;
    
    // Header
    receipt += cmd.ALIGN_CENTER;
    receipt += cmd.DOUBLE_HEIGHT;
    receipt += 'سیستم پارکینگ\n';
    receipt += cmd.NORMAL_HEIGHT;
    receipt += 'Parking Management System\n';
    receipt += `${new Date().toLocaleDateString('fa-IR')}\n`;
    receipt += cmd.FEED_LINE;
    
    // Car details
    receipt += cmd.ALIGN_LEFT;
    receipt += `کد پارکینگ: ${carData.code}\n`;
    receipt += `نوع موتر: ${carTypeName}\n`;
    receipt += `شماره پلیت: ${carData.plate_number || 'N/A'}\n`;
    receipt += `زمان ورود: ${new Date(carData.created_at).toLocaleString('fa-IR')}\n`;
    receipt += cmd.FEED_LINE;
    
    // Rate information
    receipt += cmd.ALIGN_CENTER;
    receipt += 'نرخ پارکینگ\n';
    receipt += `${carTypeName}: ${carTypeFee} افغانی / ساعت\n`;
    receipt += '* نرخ بر اساس نوع موتر محاسبه می‌شود\n';
    receipt += cmd.FEED_LINE;
    
    // Warning
    receipt += '⚠️ این رسید را نگه دارید\n';
    receipt += 'Keep this receipt safe\n';
    receipt += cmd.FEED_LINE;
    
    // QR Code placeholder
    receipt += `[QR Code: ${carData.code}]\n`;
    receipt += cmd.FEED_LINE;
    
    // Footer
    receipt += 'با تشکر از انتخاب ما\n';
    receipt += 'Thank you for choosing us\n';
    receipt += `${new Date().toLocaleTimeString('fa-IR')}\n`;
    receipt += cmd.FEED_LINE;
    
    // Cut paper
    receipt += cmd.CUT_PAPER;
    
    return receipt;
  }

  // Test print
  async testPrint() {
    const testData = {
      code: 'TEST001',
      plate_number: 'TEST-123',
      car_type_id: 1,
      created_at: new Date().toISOString()
    };
    
    return await this.printReceipt(testData, 'تکسی', 50);
  }
}

// Create global instance
window.directXPrinter = new DirectXPrinter();

// Test functions
window.testDirectPrint = async () => {
  console.log('🧪 Testing direct XPrinter print...');
  const success = await window.directXPrinter.testPrint();
  if (success) {
    console.log('✅ Direct print test successful!');
  } else {
    console.log('❌ Direct print test failed');
  }
  return success;
};

console.log('🔧 Direct XPrinter module loaded!');
console.log('📋 Available functions:');
console.log('- testDirectPrint() - Test direct printing');
console.log('- directXPrinter.printReceipt(carData, carTypeName, carTypeFee) - Print receipt');
console.log('- directXPrinter.connect() - Connect to XPrinter'); 