import React, { useState, useEffect, useCallback } from "react";
import {
  Calendar,
  Car,
  Filter,
  Eye,
  Trash2,
  CheckSquare,
  Square,
  AlertCircle,
  Info,
  CheckCircle,
  XCircle,
  Bell,
} from "lucide-react";
import { useNotifications } from "../../hooks/useNotifications";
import { useCarTypes } from "../../hooks/useCarTypes";
import {
  formatDatePersian,
  convertToPersianDigits,
} from "./../../utils/notificationUtils";

const NotificationModal = ({ isOpen, onClose, type, count, title }) => {
  const [showFilters, setShowFilters] = useState(false);
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [viewMode, setViewMode] = useState("all"); // 'all', 'unread', 'read'

  const {
    notifications,
    filteredNotifications,
    notificationStats,
    filters,
    loading,
    error,
    applyFilters,
    filterByDateRange,
    filterByCarTypes,
    filterByNotificationTypes,
    filterByReadStatus,
    filterByPriority,
    clearFilters,
    markAsRead,
    markMultipleAsRead,
    deleteNotification,
    fetchNotifications,
    fetchNotificationStats,
  } = useNotifications();

  const { carTypes } = useCarTypes();

  // Filter options
  const notificationTypeOptions = [
    { value: "entry", label: "ورود موتر", icon: Car },
    { value: "exit", label: "خروج موتر", icon: Car },
    { value: "reject", label: "رد موتر", icon: XCircle },
    { value: "payment", label: "پرداخت", icon: CheckCircle },
    { value: "system", label: "سیستم", icon: AlertCircle },
  ];

  const priorityOptions = [
    { value: "low", label: "کم", color: "text-green-600" },
    { value: "medium", label: "متوسط", color: "text-yellow-600" },
    { value: "high", label: "زیاد", color: "text-orange-600" },
    { value: "critical", label: "بحرانی", color: "text-red-600" },
  ];

  // Initialize filters based on modal type
  useEffect(() => {
    if (isOpen && type) {
      let notificationType = "entry";
      switch (type) {
        case "newEntries":
          notificationType = "entry";
          break;
        case "newExits":
          notificationType = "exit";
          break;
        case "ignored":
          notificationType = "reject";
          break;
        default:
          notificationType = "entry";
      }

      // Apply initial filter based on modal type
      filterByNotificationTypes([notificationType]);
    } else if (!isOpen) {
      // Clear filters when modal closes
      clearFilters();
      setSelectedNotifications([]);
    }
  }, [isOpen, type]); // Removed filterByNotificationTypes from dependencies

  // Handle date range selection
  const handleDateRangeChange = useCallback(
    (startDate, endDate) => {
      filterByDateRange(startDate, endDate);
    },
    [filterByDateRange]
  );

  // Handle car type selection
  const handleCarTypeChange = useCallback(
    (selectedCarTypes) => {
      filterByCarTypes(selectedCarTypes);
    },
    [filterByCarTypes]
  );

  // Handle notification type selection
  const handleNotificationTypeChange = useCallback(
    (selectedTypes) => {
      filterByNotificationTypes(selectedTypes);
    },
    [filterByNotificationTypes]
  );

  // Handle priority selection
  const handlePriorityChange = useCallback(
    (selectedPriorities) => {
      filterByPriority(selectedPriorities);
    },
    [filterByPriority]
  );

  // Handle read status change
  const handleReadStatusChange = useCallback(
    (readStatus) => {
      filterByReadStatus(readStatus);
    },
    [filterByReadStatus]
  );

  // Handle notification selection
  const handleNotificationSelect = useCallback((notificationId) => {
    setSelectedNotifications((prev) =>
      prev.includes(notificationId)
        ? prev.filter((id) => id !== notificationId)
        : [...prev, notificationId]
    );
  }, []);

  // Handle select all
  const handleSelectAll = useCallback(() => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map((n) => n.id));
    }
  }, [selectedNotifications.length, filteredNotifications]);

  // Handle mark selected as read
  const handleMarkSelectedAsRead = useCallback(() => {
    if (selectedNotifications.length > 0) {
      markMultipleAsRead(selectedNotifications);
      setSelectedNotifications([]);
    }
  }, [selectedNotifications, markMultipleAsRead]);

  // Handle delete selected
  const handleDeleteSelected = useCallback(() => {
    if (selectedNotifications.length > 0) {
      if (
        window.confirm(
          "آیا مطمئن هستید که می‌خواهید اعلان‌های انتخاب شده را حذف کنید؟"
        )
      ) {
        selectedNotifications.forEach((id) => deleteNotification(id));
        setSelectedNotifications([]);
      }
    }
  }, [selectedNotifications, deleteNotification]);

  // Get notification icon based on type
  const getNotificationIcon = useCallback(
    (type) => {
      const option = notificationTypeOptions.find((opt) => opt.value === type);
      return option ? (
        React.createElement(option.icon, { size: 16 })
      ) : (
        <Info size={16} />
      );
    },
    [notificationTypeOptions]
  );

  // Get priority color
  const getPriorityColor = useCallback(
    (priority) => {
      const option = priorityOptions.find((opt) => opt.value === priority);
      return option ? option.color : "text-gray-600";
    },
    [priorityOptions]
  );

  // Format timestamp
  const formatTimestamp = useCallback((timestamp) => {
    try {
      return formatDatePersian(timestamp, "yyyy/MM/dd HH:mm");
    } catch {
      return "نامشخص";
    }
  }, []);

  const getNotificationDetails = useCallback(() => {
    switch (type) {
      case "newEntries":
        return {
          icon: "🚗",
          description: "موترهای جدیدی که وارد پارکینگ شده‌اند",
          color: "text-blue-600",
        };
      case "newExits":
        return {
          icon: "🚪",
          description: "موترهایی که اخیراً از پارکینگ خارج شده‌اند",
          color: "text-green-600",
        };
      case "ignored":
        return {
          icon: "❌",
          description: "موترهایی که پرداخت آن‌ها نادیده گرفته شده",
          color: "text-red-600",
        };
      default:
        return {
          icon: "📢",
          description: "اطلاعات اعلان",
          color: "text-gray-600",
        };
    }
  }, [type]);

  const details = getNotificationDetails();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <div className={`text-2xl ${details.color}`}>{details.icon}</div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
              <p className="text-sm text-gray-600">{details.description}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              <Filter size={16} />
              <span>فیلترها</span>
            </button>
            <button
              onClick={clearFilters}
              className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              پاک کردن فیلترها
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50">
          <div className="bg-blue-50 p-3 rounded-lg">
            <div className="text-lg font-bold text-blue-600">
              {convertToPersianDigits(notificationStats.total)}
            </div>
            <div className="text-xs text-gray-600">کل اعلان‌ها</div>
          </div>
          <div className="bg-red-50 p-3 rounded-lg">
            <div className="text-lg font-bold text-red-600">
              {convertToPersianDigits(notificationStats.unread)}
            </div>
            <div className="text-xs text-gray-600">خوانده نشده</div>
          </div>
          <div className="bg-green-50 p-3 rounded-lg">
            <div className="text-lg font-bold text-green-600">
              {convertToPersianDigits(
                notificationStats.recentActivity.last24Hours
              )}
            </div>
            <div className="text-xs text-gray-600">امروز</div>
          </div>
          <div className="bg-yellow-50 p-3 rounded-lg">
            <div className="text-lg font-bold text-yellow-600">
              {convertToPersianDigits(
                notificationStats.recentActivity.last7Days
              )}
            </div>
            <div className="text-xs text-gray-600">هفته گذشته</div>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-gray-50 p-4 border-b">
            <h4 className="text-lg font-medium text-gray-900 mb-4">فیلترها</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar size={16} className="inline mr-1" />
                  محدوده تاریخ
                </label>
                <div className="flex space-x-2">
                  <input
                    type="date"
                    value={filters.startDate || ""}
                    onChange={(e) =>
                      handleDateRangeChange(e.target.value, filters.endDate)
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <input
                    type="date"
                    value={filters.endDate || ""}
                    onChange={(e) =>
                      handleDateRangeChange(filters.startDate, e.target.value)
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
              </div>

              {/* Car Types */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Car size={16} className="inline mr-1" />
                  نوع موتر
                </label>
                <select
                  multiple
                  value={filters.carTypes}
                  onChange={(e) =>
                    handleCarTypeChange(
                      Array.from(
                        e.target.selectedOptions,
                        (option) => option.value
                      )
                    )
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  {carTypes.map((carType) => (
                    <option key={carType.id} value={carType.id}>
                      {carType.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notification Types */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  نوع اعلان
                </label>
                <select
                  multiple
                  value={filters.notificationTypes}
                  onChange={(e) =>
                    handleNotificationTypeChange(
                      Array.from(
                        e.target.selectedOptions,
                        (option) => option.value
                      )
                    )
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  {notificationTypeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اولویت
                </label>
                <select
                  multiple
                  value={filters.priority}
                  onChange={(e) =>
                    handlePriorityChange(
                      Array.from(
                        e.target.selectedOptions,
                        (option) => option.value
                      )
                    )
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  {priorityOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Read Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  وضعیت خواندن
                </label>
                <select
                  value={
                    filters.readStatus === null
                      ? ""
                      : filters.readStatus.toString()
                  }
                  onChange={(e) =>
                    handleReadStatusChange(
                      e.target.value === "" ? null : e.target.value === "true"
                    )
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="">همه</option>
                  <option value="false">خوانده نشده</option>
                  <option value="true">خوانده شده</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        {selectedNotifications.length > 0 && (
          <div className="flex items-center justify-between p-3 bg-blue-50 border-b">
            <span className="text-sm text-blue-700">
              {convertToPersianDigits(selectedNotifications.length)} اعلان
              انتخاب شده
            </span>
            <div className="flex space-x-2">
              <button
                onClick={handleMarkSelectedAsRead}
                className="flex items-center space-x-1 px-3 py-1 text-sm text-green-700 bg-green-100 rounded hover:bg-green-200"
              >
                <CheckSquare size={14} />
                <span>علامت‌گذاری به عنوان خوانده شده</span>
              </button>
              <button
                onClick={handleDeleteSelected}
                className="flex items-center space-x-1 px-3 py-1 text-sm text-red-700 bg-red-100 rounded hover:bg-red-200"
              >
                <Trash2 size={14} />
                <span>حذف</span>
              </button>
            </div>
          </div>
        )}

        {/* Notifications List */}
        <div className="overflow-y-auto max-h-96">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">در حال بارگذاری...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
              <p className="text-red-600">{error}</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600">هیچ اعلانی یافت نشد</p>
            </div>
          ) : (
            <div className="p-4 space-y-2">
              {/* Select All */}
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <button
                  onClick={handleSelectAll}
                  className="flex items-center space-x-2"
                >
                  {selectedNotifications.length ===
                  filteredNotifications.length ? (
                    <CheckSquare size={16} className="text-blue-600" />
                  ) : (
                    <Square size={16} className="text-gray-400" />
                  )}
                  <span className="text-sm text-gray-700">انتخاب همه</span>
                </button>
              </div>

              {/* Notifications */}
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border rounded-lg hover:bg-gray-50 transition-colors ${
                    notification.read ? "bg-gray-50" : "bg-white"
                  } ${
                    selectedNotifications.includes(notification.id)
                      ? "ring-2 ring-blue-500"
                      : ""
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {/* Selection Checkbox */}
                    <button
                      onClick={() => handleNotificationSelect(notification.id)}
                      className="mt-1"
                    >
                      {selectedNotifications.includes(notification.id) ? (
                        <CheckSquare size={16} className="text-blue-600" />
                      ) : (
                        <Square size={16} className="text-gray-400" />
                      )}
                    </button>

                    {/* Notification Icon */}
                    <div className="flex-shrink-0">
                      {getNotificationIcon(
                        notification.action || notification.type
                      )}
                    </div>

                    {/* Notification Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4
                          className={`text-sm font-medium ${
                            notification.read
                              ? "text-gray-600"
                              : "text-gray-900"
                          }`}
                        >
                          {notification.title}
                        </h4>
                        <div className="flex items-center space-x-2">
                          {notification.priority && (
                            <span
                              className={`text-xs px-2 py-1 rounded ${getPriorityColor(
                                notification.priority
                              )}`}
                            >
                              {
                                priorityOptions.find(
                                  (p) => p.value === notification.priority
                                )?.label
                              }
                            </span>
                          )}
                          <span className="text-xs text-gray-500">
                            {formatTimestamp(notification.timestamp)}
                          </span>
                        </div>
                      </div>

                      <p
                        className={`text-sm mt-1 ${
                          notification.read ? "text-gray-500" : "text-gray-700"
                        }`}
                      >
                        {notification.message}
                      </p>

                      {notification.carType && (
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span>نوع موتر: {notification.carType}</span>
                          {notification.vehicleInfo && (
                            <span>
                              پلیت: {notification.vehicleInfo.licensePlate}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-1">
                      {!notification.read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          className="p-1 text-gray-400 hover:text-green-600"
                          title="علامت‌گذاری به عنوان خوانده شده"
                        >
                          <Eye size={14} />
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(notification.id)}
                        className="p-1 text-gray-400 hover:text-red-600"
                        title="حذف"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end space-x-3 p-6 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
