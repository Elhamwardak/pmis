/**
 * Utility functions for notification management
 */

// Persian digits mapping
const persianDigits = {
  '0': '۰',
  '1': '۱',
  '2': '۲',
  '3': '۳',
  '4': '۴',
  '5': '۵',
  '6': '۶',
  '7': '۷',
  '8': '۸',
  '9': '۹'
};

/**
 * Convert English digits to Persian digits
 * @param {string} text - Text containing English digits
 * @returns {string} Text with Persian digits
 */
export const convertToPersianDigits = (text) => {
  if (!text) return text;
  return text.toString().replace(/[0-9]/g, (digit) => persianDigits[digit]);
};

/**
 * Format date for display with Persian digits
 * @param {Date|string} date - Date to format
 * @param {string} format - Date format (default: 'yyyy/MM/dd HH:mm')
 * @returns {string} Formatted date with Persian digits
 */
export const formatDatePersian = (date, format = 'yyyy/MM/dd HH:mm') => {
  try {
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return 'نامشخص';
    
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');
    
    let formatted = format
      .replace('yyyy', year)
      .replace('MM', month)
      .replace('dd', day)
      .replace('HH', hours)
      .replace('mm', minutes);
    
    return convertToPersianDigits(formatted);
  } catch (error) {
    return 'نامشخص';
  }
};

/**
 * Get relative time in Persian
 * @param {Date|string} date - Date to get relative time for
 * @returns {string} Relative time in Persian
 */
export const getRelativeTimePersian = (date) => {
  try {
    const now = new Date();
    const dateObj = new Date(date);
    const diffInSeconds = Math.floor((now - dateObj) / 1000);
    
    if (diffInSeconds < 60) {
      return 'همین لحظه';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${convertToPersianDigits(minutes)} دقیقه پیش`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${convertToPersianDigits(hours)} ساعت پیش`;
    } else if (diffInSeconds < 2592000) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${convertToPersianDigits(days)} روز پیش`;
    } else {
      return formatDatePersian(date, 'yyyy/MM/dd');
    }
  } catch (error) {
    return 'نامشخص';
  }
};

/**
 * Validate notification filter parameters
 * @param {Object} filters - Filter parameters
 * @returns {Object} Validated filters
 */
export const validateNotificationFilters = (filters) => {
  const validated = { ...filters };
  
  // Validate dates
  if (validated.startDate) {
    const startDate = new Date(validated.startDate);
    if (isNaN(startDate.getTime())) {
      delete validated.startDate;
    }
  }
  
  if (validated.endDate) {
    const endDate = new Date(validated.endDate);
    if (isNaN(endDate.getTime())) {
      delete validated.endDate;
    }
  }
  
  // Validate arrays
  if (validated.carTypes && !Array.isArray(validated.carTypes)) {
    validated.carTypes = [];
  }
  
  if (validated.notificationTypes && !Array.isArray(validated.notificationTypes)) {
    validated.notificationTypes = [];
  }
  
  if (validated.priority && !Array.isArray(validated.priority)) {
    validated.priority = [];
  }
  
  // Validate numbers
  if (validated.limit && (isNaN(validated.limit) || validated.limit < 1)) {
    validated.limit = 50;
  }
  
  if (validated.offset && (isNaN(validated.offset) || validated.offset < 0)) {
    validated.offset = 0;
  }
  
  return validated;
};

/**
 * Generate notification title based on type and data
 * @param {string} type - Notification type
 * @param {Object} data - Notification data
 * @returns {string} Generated title
 */
export const generateNotificationTitle = (type, data = {}) => {
  const titles = {
    entry: 'ورود موتر جدید',
    exit: 'خروج موتر',
    reject: 'رد موتر',
    payment: 'پرداخت جدید',
    system: 'اعلان سیستم'
  };
  
  let title = titles[type] || 'اعلان جدید';
  
  if (data.vehicleInfo?.licensePlate) {
    title += ` - ${convertToPersianDigits(data.vehicleInfo.licensePlate)}`;
  }
  
  return title;
};

/**
 * Generate notification message based on type and data
 * @param {string} type - Notification type
 * @param {Object} data - Notification data
 * @returns {string} Generated message
 */
export const generateNotificationMessage = (type, data = {}) => {
  const messages = {
    entry: `موتر با پلیت ${convertToPersianDigits(data.vehicleInfo?.licensePlate || 'نامشخص')} وارد پارکینگ شد`,
    exit: `موتر با پلیت ${convertToPersianDigits(data.vehicleInfo?.licensePlate || 'نامشخص')} از پارکینگ خارج شد`,
    reject: `موتر با پلیت ${convertToPersianDigits(data.vehicleInfo?.licensePlate || 'نامشخص')} رد شد`,
    payment: `پرداخت جدید به مبلغ ${convertToPersianDigits(data.amount || 0)} افغانی ثبت شد`,
    system: data.message || 'اعلان سیستم'
  };
  
  return messages[type] || 'اعلان جدید دریافت شد';
};

/**
 * Get notification priority based on type and data
 * @param {string} type - Notification type
 * @param {Object} data - Notification data
 * @returns {string} Priority level
 */
export const getNotificationPriority = (type, data = {}) => {
  const priorities = {
    entry: 'medium',
    exit: 'low',
    reject: 'high',
    payment: 'medium',
    system: data.priority || 'low'
  };
  
  return priorities[type] || 'low';
};

/**
 * Check if notification is recent (within last 24 hours)
 * @param {Date|string} timestamp - Notification timestamp
 * @returns {boolean} True if recent
 */
export const isRecentNotification = (timestamp) => {
  try {
    const now = new Date();
    const notificationDate = new Date(timestamp);
    const diffInHours = (now - notificationDate) / (1000 * 60 * 60);
    return diffInHours <= 24;
  } catch {
    return false;
  }
};

/**
 * Group notifications by date
 * @param {Array} notifications - Array of notifications
 * @returns {Object} Grouped notifications
 */
export const groupNotificationsByDate = (notifications) => {
  const groups = {
    today: [],
    yesterday: [],
    thisWeek: [],
    thisMonth: [],
    older: []
  };
  
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const thisWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  notifications.forEach(notification => {
    const notificationDate = new Date(notification.timestamp);
    
    if (notificationDate >= today) {
      groups.today.push(notification);
    } else if (notificationDate >= yesterday) {
      groups.yesterday.push(notification);
    } else if (notificationDate >= thisWeek) {
      groups.thisWeek.push(notification);
    } else if (notificationDate >= thisMonth) {
      groups.thisMonth.push(notification);
    } else {
      groups.older.push(notification);
    }
  });
  
  return groups;
}; 