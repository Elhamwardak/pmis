import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getComponentInfo } from '../ComponentRegistry';

/**
 * Header Component - Exact replica of admin layout
 * Provides top navigation with Persian text and specific styling
 */
const Header = ({ onSidebarToggle, currentComponent }) => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /**
   * Toggle user menu
   */
  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  /**
   * Get current component info
   */
  const currentComponentInfo = getComponentInfo(currentComponent);

  return (
    <header className="bg-blue-600 text-white shadow-lg border-b border-blue-700" style={{ boxShadow: '0 1px 5px 0 black' }}>
      <div className="px-4 py-2">
        <div className="flex items-center justify-between">
          {/* Left Section - Logo and Title */}
          <div className="flex items-center space-x-4">
            <img 
              alt="System Logo" 
              src="/src/assets/images/logo.png" 
              className="w-16 h-20 object-cover rounded"
            />
            <div>
              <h3 className="text-2xl font-medium text-white">
                سیستم مدیریت پارکینگ میدان هوایی بین المللی کابل
              </h3>
            </div>
          </div>

          {/* Right Section - Controls */}
          <div className="flex items-center space-x-2">
            {/* Refresh Button */}
            <button 
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm transition-colors"
              title="بارگذاری مجدد"
            >
              <i className="bi bi-arrow-clockwise"></i>
            </button>

            {/* Gate Control Dropdown */}
            <div className="bg-white text-gray-800 px-3 py-1 rounded text-sm">
              <select 
                className="bg-gray-100 border border-gray-300 text-sm rounded px-2 py-1 w-44"
                defaultValue="1"
              >
                <option value="1">کنترل راه بند ( فعال )</option>
                <option value="2">کنترل راهبند ( غیر فعال )</option>
              </select>
            </div>

            {/* Profile Button */}
            <button 
              className="bg-white text-gray-800 px-3 py-1 rounded text-sm hover:bg-gray-100 transition-colors"
              title="پروفایل"
            >
              پروفایل <i className="bi bi-person-circle"></i>
            </button>

            {/* Language Button */}
            <button 
              className="bg-white text-gray-800 px-3 py-1 rounded text-sm hover:bg-gray-100 transition-colors"
              title="تغیر زبان"
            >
              <span>فارسی</span>
              <i className="bi bi-translate mr-1"></i>
            </button>

            {/* Logout Button */}
            <button 
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
              title="خارج شدن از سیستم"
              onClick={logout}
            >
              خارج شدن از سیستم <i className="bi bi-power"></i>
            </button>
          </div>
        </div>
      </div>

      {/* User Badge */}
      <div className="px-4 pb-2">
        <span className="inline-flex items-center bg-green-600 text-white px-3 py-1 rounded text-sm font-semibold shadow ">
          {user?.firstName} {user?.lastName} <i className="bi bi-person-circle mr-1"></i>
        </span>
      </div>

      {/* Navigation Tabs */}
      <div className="px-4 pb-2">
        <div className="flex items-center justify-between">
          {/* Left Section - System Management */}
          <div className="flex space-x-2">
            <button 
              className="bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium"
              title="مدیریت سیستم"
            >
              مدیریت سیستم
            </button>
            <button 
              className="bg-transparent border border-blue-700 text-blue-700 hover:bg-blue-700 hover:text-white px-4 py-2 rounded text-sm font-medium transition-colors"
              title="گزارشات"
            >
              گزارشات
            </button>
          </div>

          {/* Right Section - Vehicle Statistics */}
          <div className="flex space-x-2">
            {/* New Vehicles */}
            <button 
              className="relative bg-transparent border border-blue-700 text-blue-700 hover:bg-blue-700 hover:text-white px-4 py-2 rounded text-sm font-medium transition-colors"
              title="موتر های تازه وارد شده"
            >
              موتر های تازه وارد شده
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                384
              </span>
            </button>

            {/* Exited Vehicles */}
            <button 
              className="relative bg-transparent border border-blue-700 text-blue-700 hover:bg-blue-700 hover:text-white px-4 py-2 rounded text-sm font-medium transition-colors"
              title="موتر های تازه خارج شده"
            >
              موتر های تازه خارج شده
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                2749
              </span>
            </button>

            {/* Ignored Vehicles */}
            <button 
              className="relative bg-transparent border border-blue-700 text-blue-700 hover:bg-blue-700 hover:text-white px-4 py-2 rounded text-sm font-medium transition-colors"
              title="موترهای صرف نظر شده"
            >
              موترهای صرف نظر شده
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                0
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header; 