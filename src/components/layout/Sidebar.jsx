import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  BsPerson,
  BsCreditCard,
  BsCarFront,
  BsGeoAlt,
  BsCashStack,
  BsChevronLeft,
  BsChevronRight,
  BsBarChart,
  BsGear,
  BsCameraVideo,
  BsCamera,
  BsClipboard,
  BsFileEarmarkBarGraph,
} from "react-icons/bs";

const iconMap = {
  dashboard: <BsBarChart />,
  users: <BsPerson />,
  cards: <BsCreditCard />,
  sessions: <BsCarFront />,
  zones: <BsGeoAlt />,
  payments: <BsCashStack />,
  category: <BsClipboard />,
  rates: <BsCashStack />,
  revenue: <BsCreditCard />,
  reports: <BsFileEarmarkBarGraph />,
  settings: <BsGear />,
  camera: <BsCamera />,
  "camera-control": <BsCameraVideo />,
};

/**
 * Sidebar Component - Exact replica of admin layout
 * Provides navigation with Persian text and specific styling
 */
const Sidebar = ({
  navigationItems,
  currentComponent,
  onNavigate,
  collapsed,
  onToggle,
  sidebarTitle = "مدیریت سیستم",
}) => {
  const { user, hasPermission } = useAuth();

  /**
   * Handle navigation item click
   * @param {Object} item - Navigation item
   */
  const handleItemClick = (item) => {
    // Check permissions
    if (item.permissions && item.permissions.length > 0) {
      const hasAccess = item.permissions.some((permission) =>
        hasPermission(permission)
      );
      if (!hasAccess) return;
    }

    onNavigate(item.id);
  };

  /**
   * Check if navigation item is active
   * @param {Object} item - Navigation item
   * @returns {boolean} True if active
   */
  const isActive = (item) => {
    return currentComponent === item.id;
  };

  return (
    <div
      className="sidebar"
      style={{
        width: collapsed ? 80 : 300,
        minHeight: "100vh",
        background: "#fff",
        color: "#222e3c",
        transition: "width 0.2s cubic-bezier(.4,0,.2,1)",
        boxShadow: "2px 0 8px rgba(0,0,0,0.07)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: 16,
        paddingBottom: 16,
        marginRight: 0,
        paddingRight: 0,
      }}
    >
      {/* Header and Collapse Button */}
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          marginBottom: 16,
          padding: collapsed ? 0 : "0 16px",
        }}
      >
        {!collapsed && (
          <span
            style={{
              fontWeight: 700,
              fontSize: 20,
              color: "#1976d2",
              letterSpacing: 1,
            }}
          >
            {sidebarTitle}
          </span>
        )}
        <button
          onClick={onToggle}
          style={{
            width: 40,
            height: 40,
            background: "#f3f4f6",
            border: "none",
            color: "#222e3c",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: 20,
            transition: "all 0.2s cubic-bezier(.4,0,.2,1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginLeft: collapsed ? 0 : 8,
          }}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <BsChevronRight /> : <BsChevronLeft />}
        </button>
      </div>
      {/* Navigation */}
      <ul
        style={{
          listStyle: "none",
          padding: 0,
          margin: 0,
          width: "100%",
        }}
      >
        {navigationItems.map((item) => {
          if (item.type === "section") {
            return (
              <li
                key={item.id}
                style={{
                  padding: collapsed ? "10px 0" : "10px 24px",
                  fontWeight: 700,
                  fontSize: 16,
                  color: "#1976d2",
                  background: "none",
                  cursor: "default",
                  border: "none",
                  margin: collapsed ? "0 auto 8px auto" : "0 8px 8px 8px",
                  textAlign: collapsed ? "center" : "right",
                  opacity: 0.85,
                }}
                aria-disabled="true"
              >
                {item.title}
              </li>
            );
          }
          const hasAccess =
            !item.permissions ||
            item.permissions.length === 0 ||
            item.permissions.some((permission) => hasPermission(permission));
          if (!hasAccess) return null;
          const active = isActive(item);
          return (
            <li
              key={item.id}
              onClick={() => handleItemClick(item)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                padding: collapsed ? "10px 0" : "10px 24px",
                background: active ? "#e3f2fd" : "none",
                color: active ? "#1976d2" : "#222e3c",
                fontWeight: active ? 600 : 400,
                fontSize: 18,
                cursor: "pointer",
                border: "none",
                borderRadius: 8,
                margin: collapsed ? "0 auto 8px auto" : "0 8px 8px 8px",
                justifyContent: collapsed ? "center" : "flex-start",
                transition: "all 0.2s cubic-bezier(.4,0,.2,1)",
              }}
              title={item.title}
              tabIndex={0}
            >
              <span
                style={{
                  fontSize: 24,
                  display: "inline-block",
                  width: 32,
                  textAlign: "center",
                }}
              >
                {iconMap[item.id] || <BsCreditCard />}
              </span>
              {!collapsed && (
                <span style={{ whiteSpace: "nowrap" }}>{item.title}</span>
              )}
            </li>
          );
        })}
      </ul>
      {/* User Profile Section */}
      {user && (
        <div
          style={{
            width: "100%",
            borderTop: "1px solid #f3f4f6",
            padding: collapsed ? "12px 0" : "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: 12,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              background: "#1976d2",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 700,
              fontSize: 18,
            }}
          >
            {user.firstName?.charAt(0) || user.username?.charAt(0) || "U"}
          </div>
          {!collapsed && (
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: "#222e3c",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {user.firstName} {user.lastName}
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: "#888",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {user.role}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * SidebarReports Component - Reports-specific sidebar navigation
 */
export const SidebarReports = ({ currentActiveTab, setCurrentActiveTab }) => {
  const reportTabs = [
    { id: 'daily', title: 'گزارش روزانه', icon: '📊' },
    { id: 'weekly', title: 'گزارش هفتگی', icon: '📈' },
    { id: 'monthly', title: 'گزارش ماهانه', icon: '📅' },
    { id: 'yearly', title: 'گزارش سالانه', icon: '📋' }
  ];

  return (
    <div className="sidebar-reports" style={{
      width: 250,
      minHeight: '100vh',
      background: '#fff',
      color: '#222e3c',
      boxShadow: '2px 0 8px rgba(0,0,0,0.07)',
      display: 'flex',
      flexDirection: 'column',
      padding: '20px 0',
      borderRight: '1px solid #e5e7eb'
    }}>
      <div style={{
        padding: '0 20px',
        marginBottom: '20px'
      }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#1976d2',
          margin: '0 0 10px 0',
          textAlign: 'right'
        }}>
          گزارش‌ها
        </h3>
      </div>
      
      <ul style={{
        listStyle: 'none',
        padding: 0,
        margin: 0
      }}>
        {reportTabs.map((tab) => (
          <li key={tab.id}>
            <button
              onClick={() => setCurrentActiveTab(tab.id)}
              style={{
                width: '100%',
                padding: '12px 20px',
                background: currentActiveTab === tab.id ? '#e3f2fd' : 'transparent',
                color: currentActiveTab === tab.id ? '#1976d2' : '#222e3c',
                border: 'none',
                textAlign: 'right',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: currentActiveTab === tab.id ? '600' : '400',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <span style={{ fontSize: '16px' }}>{tab.icon}</span>
              {tab.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;
