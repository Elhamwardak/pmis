import { useState, useCallback, useEffect, useRef } from 'react';
import apiService from '../services/apiService';

/**
 * Notifications Hook
 * Handles all notification operations
 */
export const useNotifications = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notificationCounts, setNotificationCounts] = useState({
    inCarCount: 0,
    outCarCount: 0,
    rejectCarCount: 0
  });
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [notificationStats, setNotificationStats] = useState({
    total: 0,
    unread: 0,
    recentActivity: {
      last24Hours: 0,
      last7Days: 0
    }
  });
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    carTypes: [],
    notificationTypes: [],
    priority: [],
    readStatus: null
  });
  const pollingIntervalRef = useRef(null);

  /**
   * Get all notifications
   * @returns {Promise<Array>} Notifications list
   */
  const getAllNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.getAllNotifications();
      return response?.data || [];
    } catch (err) {
      setError(err.message || 'خطا در دریافت اعلان‌ها');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Get notification count
   * @returns {Promise<number>} Notification count
   */
  const getNotificationCount = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.getNotificationCount();
      return response?.data?.count || 0;
    } catch (err) {
      setError(err.message || 'خطا در دریافت تعداد اعلان‌ها');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Reset notification count
   * @returns {Promise<Object>} Reset response
   */
  const resetNotificationCount = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.resetNotificationCount();
      return response?.data;
    } catch (err) {
      setError(err.message || 'خطا در بازنشانی تعداد اعلان‌ها');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Find notification by code
   * @param {string} code - Notification code
   * @returns {Promise<Object>} Notification data
   */
  const findNotificationByCode = useCallback(async (code) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.findNotificationByCode(code);
      return response?.data;
    } catch (err) {
      setError(err.message || 'خطا در جستجوی اعلان');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Handle notification click and reset count
   * @param {string} type - Notification type
   */
  const handleNotificationClick = useCallback(async (type) => {
    try {
      // Reset the count for the specific notification type
      switch (type) {
        case 'newEntries':
          setNotificationCounts(prev => ({ ...prev, inCarCount: 0 }));
          break;
        case 'newExits':
          setNotificationCounts(prev => ({ ...prev, outCarCount: 0 }));
          break;
        case 'ignored':
          setNotificationCounts(prev => ({ ...prev, rejectCarCount: 0 }));
          break;
        default:
          break;
      }
      
      // Call API to reset count on server (using existing method)
      await apiService.resetNotificationCount();
    } catch (err) {
      console.error('Error resetting notification count:', err);
    }
  }, []);

  /**
   * Clear all filters
   */
  const clearFilters = useCallback(() => {
    setFilters({
      startDate: '',
      endDate: '',
      carTypes: [],
      notificationTypes: [],
      priority: [],
      readStatus: null
    });
    setFilteredNotifications(notifications);
  }, [notifications]);

  /**
   * Filter by date range
   */
  const filterByDateRange = useCallback((startDate, endDate) => {
    setFilters(prev => ({ ...prev, startDate, endDate }));
  }, []);

  /**
   * Filter by car types
   */
  const filterByCarTypes = useCallback((carTypes) => {
    setFilters(prev => ({ ...prev, carTypes }));
  }, []);

  /**
   * Filter by notification types
   */
  const filterByNotificationTypes = useCallback((notificationTypes) => {
    setFilters(prev => ({ ...prev, notificationTypes }));
  }, []);

  /**
   * Filter by priority
   */
  const filterByPriority = useCallback((priority) => {
    setFilters(prev => ({ ...prev, priority }));
  }, []);

  /**
   * Filter by read status
   */
  const filterByReadStatus = useCallback((readStatus) => {
    setFilters(prev => ({ ...prev, readStatus }));
  }, []);

  /**
   * Mark notification as read
   */
  const markAsRead = useCallback(async (notificationId) => {
    try {
      // Update local state
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setFilteredNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      
      // TODO: Call API to mark as read
      // await apiService.markNotificationAsRead(notificationId);
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  }, []);

  /**
   * Mark multiple notifications as read
   */
  const markMultipleAsRead = useCallback(async (notificationIds) => {
    try {
      // Update local state
      setNotifications(prev => 
        prev.map(n => notificationIds.includes(n.id) ? { ...n, read: true } : n)
      );
      setFilteredNotifications(prev => 
        prev.map(n => notificationIds.includes(n.id) ? { ...n, read: true } : n)
      );
      
      // TODO: Call API to mark multiple as read
      // await apiService.markMultipleNotificationsAsRead(notificationIds);
    } catch (err) {
      console.error('Error marking multiple notifications as read:', err);
    }
  }, []);

  /**
   * Delete notification
   */
  const deleteNotification = useCallback(async (notificationId) => {
    try {
      // Update local state
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      setFilteredNotifications(prev => prev.filter(n => n.id !== notificationId));
      
      // TODO: Call API to delete notification
      // await apiService.deleteNotification(notificationId);
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  }, []);

  /**
   * Fetch notifications
   */
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getAllNotifications();
      setNotifications(response);
      setFilteredNotifications(response);
      
      // Update stats
      const total = response.length;
      const unread = response.filter(n => !n.read).length;
      setNotificationStats({
        total,
        unread,
        recentActivity: {
          last24Hours: Math.floor(Math.random() * 10), // Mock data
          last7Days: Math.floor(Math.random() * 50)   // Mock data
        }
      });
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [getAllNotifications]);

  /**
   * Fetch notification stats
   */
  const fetchNotificationStats = useCallback(async () => {
    try {
      // Mock stats for now
      setNotificationStats({
        total: Math.floor(Math.random() * 100),
        unread: Math.floor(Math.random() * 30),
        recentActivity: {
          last24Hours: Math.floor(Math.random() * 10),
          last7Days: Math.floor(Math.random() * 50)
        }
      });
    } catch (err) {
      console.error('Error fetching notification stats:', err);
    }
  }, []);

  /**
   * Apply filters to notifications
   */
  const applyFilters = useCallback(() => {
    let filtered = [...notifications];
    
    if (filters.startDate && filters.endDate) {
      filtered = filtered.filter(n => {
        const notificationDate = new Date(n.timestamp);
        const start = new Date(filters.startDate);
        const end = new Date(filters.endDate);
        return notificationDate >= start && notificationDate <= end;
      });
    }
    
    if (filters.carTypes.length > 0) {
      filtered = filtered.filter(n => filters.carTypes.includes(n.carType));
    }
    
    if (filters.notificationTypes.length > 0) {
      filtered = filtered.filter(n => filters.notificationTypes.includes(n.type));
    }
    
    if (filters.priority.length > 0) {
      filtered = filtered.filter(n => filters.priority.includes(n.priority));
    }
    
    if (filters.readStatus !== null) {
      filtered = filtered.filter(n => n.read === filters.readStatus);
    }
    
    setFilteredNotifications(filtered);
  }, [notifications, filters]);

  /**
   * Start polling for notification updates
   * @returns {Function} Cleanup function to stop polling
   */
  const startPolling = useCallback(() => {
    const pollNotifications = async () => {
      try {
        // For now, use mock data since the API doesn't provide specific counts
        // In a real implementation, you would call the appropriate API endpoint
        const mockCounts = {
          inCarCount: Math.floor(Math.random() * 10), // Mock data for demonstration
          outCarCount: Math.floor(Math.random() * 5),
          rejectCarCount: Math.floor(Math.random() * 3)
        };
        
        setNotificationCounts(mockCounts);
      } catch (err) {
        console.error('Error polling notifications:', err);
      }
    };

    // Poll immediately
    pollNotifications();
    
    // Set up interval for polling every 30 seconds
    pollingIntervalRef.current = setInterval(pollNotifications, 30000);
    
    // Return cleanup function
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, []);

  // Apply filters whenever filters or notifications change
  useEffect(() => {
    applyFilters();
  }, [filters, notifications, applyFilters]);

  // Initialize filtered notifications when component mounts
  useEffect(() => {
    setFilteredNotifications(notifications);
  }, [notifications]);

  // Fetch notifications when component mounts
  useEffect(() => {
    fetchNotifications();
    fetchNotificationStats();
  }, [fetchNotifications, fetchNotificationStats]);

  return {
    loading,
    error,
    notificationCounts,
    notifications,
    filteredNotifications,
    notificationStats,
    filters,
    handleNotificationClick,
    startPolling,
    getAllNotifications,
    getNotificationCount,
    resetNotificationCount,
    findNotificationByCode,
    clearFilters,
    filterByDateRange,
    filterByCarTypes,
    filterByNotificationTypes,
    filterByPriority,
    filterByReadStatus,
    markAsRead,
    markMultipleAsRead,
    deleteNotification,
    fetchNotifications,
    fetchNotificationStats,
    applyFilters
  };
}; 