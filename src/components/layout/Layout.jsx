import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNotifications } from "../../hooks/useNotifications";
import NotificationModal from "../ui/NotificationModal";
import Dashboard from "../../pages/dashboard/Dashboard";
import UserManagement from "../../pages/dashboard/UserManagement";
import ParkingManagement from "../../pages/dashboard/ParkingManagement";
import CarTypeManagement from "../../pages/dashboard/CarTypeManagement";
import ParkingTypeManagement from "../../pages/dashboard/ParkingTypeManagement";
import IncomeManagement from "../../pages/dashboard/IncomeManagement";
import Reports from "../../pages/dashboard/Reports";
import SettingsManagement from "../../pages/dashboard/SettingsManagement";
import Notifications from "../../pages/dashboard/Notifications";
import Sidebar from "./Sidebar";

const Layout = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("مدیریت سیستم");
  const [activeSidebarItem, setActiveSidebarItem] = useState("users");
  const [activeReport, setActiveReport] = useState("all-car-details");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notificationModal, setNotificationModal] = useState({
    isOpen: false,
    type: null,
    title: null,
  });

  // Use the notification hook
  const {
    notificationCounts,
    loading: notificationLoading,
    error: notificationError,
    handleNotificationClick: originalHandleNotificationClick,
    startPolling,
  } = useNotifications();

  const sidebarItems = [
    { id: "users", title: "مدیریت کاربران" },
    { id: "cards", title: "مدیریت پارکینگ" },
    { id: "sessions", title: "مدیریت کتکوری موتر ها" },
    { id: "zones", title: "مدیریت نرخ کتکوری ها" },
    { id: "payments", title: "عواید" },
  ];

  const reportsItems = [
    { id: "parking-status", title: "گزارش روزانه" },
    { id: "revenue", title: "گزارشات عواید" },
    { id: "inspection", title: "گزارش تفتیش" },
  ];

  const handleLogout = () => {
    logout();
  };

  const handleSidebarItemClick = (itemId) => {
    if (activeTab === "گزارشات") {
      setActiveReport(itemId);
    } else {
      setActiveSidebarItem(itemId);
    }
  };

  // Enhanced notification click handler
  const handleNotificationClick = (type) => {
    const titles = {
      newEntries: "موتر های تازه وارد شده",
      newExits: "موتر های تازه خارج شده",
      ignored: "موترهای صرف نظر شده",
    };

    setNotificationModal({
      isOpen: true,
      type,
      title: titles[type],
    });

    // Call the original handler to reset count
    originalHandleNotificationClick(type);
  };

  const closeNotificationModal = () => {
    setNotificationModal({
      isOpen: false,
      type: null,
      title: null,
    });
  };

  // Start polling for notification updates when component mounts
  useEffect(() => {
    const cleanup = startPolling();
    return cleanup;
  }, [startPolling]);

  /**
   * Render content based on active sidebar item
   */
  const renderContent = () => {
    if (activeTab === "گزارشات") {
      return (
        <Reports
          activeReport={activeReport}
          setActiveReport={setActiveReport}
        />
      );
    }

    switch (activeSidebarItem) {
      case "dashboard":
        return <Dashboard />;
      case "users":
        return <UserManagement />;
      case "cards":
        return <ParkingManagement />;
      case "sessions":
        return <CarTypeManagement />;
      case "zones":
        return <ParkingTypeManagement />;
      case "payments":
        return <IncomeManagement />;
      case "settings":
        return <SettingsManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div
      style={{
        width: "100vw",
        minHeight: "100vh",
        margin: 0,
        padding: 0,
        backgroundColor: "rgba(0, 0, 0, 0.07)",
        fontFamily: "Calibri",
        fontSize: "20px",
        lineHeight: "25px",
      }}
    >
      {/* Header */}
      <header
        className="bg-primary text-black py-2 mb-4"
        style={{
          width: "100%",
          height: "121px",
          margin: "0px 0px 24px",
          padding: "8px 0px",
          backgroundColor: "rgb(13, 110, 253)",
          fontFamily: "Calibri",
          fontSize: "20px",
          lineHeight: "25px",
          boxShadow: "rgb(0, 0, 0) 0px 1px 5px 0px",
          zIndex: 1000,
        }}
      >
        <div
          className="p-2 pb-0 pt-0"
          style={{
            width: "100%",
            height: "80px",
            margin: 0,
            padding: "0px 8px",
            fontFamily: "Calibri",
            fontSize: "20px",
            lineHeight: "25px",
          }}
        >
          <div
            className="row m-0 p-0 justify-content-between"
            style={{
              width: "100%",
              height: "80px",
              margin: 0,
              padding: 0,
              fontFamily: "Calibri",
              fontSize: "20px",
              lineHeight: "25px",
            }}
          >
            <div
              className="col-md-6 d-flex"
              style={{
                width: "50%",
                height: "80px",
                margin: 0,
                padding: "0px 12px",
                fontFamily: "Calibri",
                fontSize: "20px",
                lineHeight: "25px",
              }}
            >
              <img
                alt="System Logo"
                src="/src/assets/images/logo.png"
                style={{
                  width: "73.5469px",
                  height: "80px",
                  margin: 0,
                  padding: 0,
                }}
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
              <h3
                className="pt-4 text-light h2"
                style={{
                  width: "690px",
                  height: "72px",
                  margin: "0px 0px 8px",
                  padding: "24px 0px 0px",
                  color: "rgb(248, 249, 250)",
                  fontFamily: "Calibri",
                  fontSize: "32px",
                  fontWeight: 500,
                  lineHeight: "38.4px",
                }}
              >
                سیستم مدیریت پارکینگ میدان هوایی کابل
              </h3>
            </div>
            <div
              className="col-md-6"
              style={{
                width: "50%",
                height: "80px",
                margin: 0,
                padding: "0px 12px",
                fontFamily: "Calibri",
                fontSize: "20px",
                lineHeight: "25px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: "16px",
                  height: "100%",
                }}
              >
                <div
                  className="btn btn-success"
                  style={{
                    padding: "4px 16px",
                    backgroundColor: "rgb(25, 135, 84)",
                    color: "#fff",
                    fontFamily: "Calibri",
                    textAlign: "center",
                    lineHeight: "24px",
                    border: "1px solid rgb(25, 135, 84)",
                    borderRadius: "6px",
                  }}
                  title="بارگذاری مجدد"
                >
                  <i className="bi bi-arrow-clockwise"></i>
                </div>
                <div
                  className="btn btn-light"
                  style={{
                    padding: "4px 12px",
                    backgroundColor: "rgb(248, 249, 250)",
                    fontFamily: "Calibri",
                    textAlign: "center",
                    lineHeight: "24px",
                    border: "1px solid rgb(248, 249, 250)",
                    borderRadius: "6px",
                  }}
                  title="کنترل راه بند"
                >
                  <select
                    className="form-select"
                    id="doorId"
                    style={{
                      minWidth: "120px",
                      backgroundColor: "rgb(239, 239, 239)",
                      fontFamily: "Calibri",
                      border: "1px solid rgb(118, 118, 118)",
                    }}
                  >
                    <option value="1">کنترل راه بند ( فعال )</option>
                    <option value="2">کنترل راهبند ( غیر فعال )</option>
                  </select>
                </div>
                <div
                  className="btn btn-light"
                  style={{
                    padding: "4px 12px",
                    backgroundColor: "rgb(248, 249, 250)",
                    fontFamily: "Calibri",
                    textAlign: "center",
                    lineHeight: "24px",
                    border: "1px solid rgb(248, 249, 250)",
                    borderRadius: "6px",
                  }}
                  title="پروفایل"
                >
                  پروفایل <i className="bi bi-person-circle"></i>
                </div>
                <div
                  className="btn btn-light"
                  style={{
                    padding: "4px 12px",
                    backgroundColor: "rgb(248, 249, 250)",
                    fontFamily: "Calibri",
                    textAlign: "center",
                    lineHeight: "24px",
                    border: "1px solid rgb(248, 249, 250)",
                    borderRadius: "6px",
                  }}
                  title="تغیر زبان"
                >
                  <span>فارسی</span>
                  <i className="bi bi-translate"></i>
                </div>
                <div
                  className="btn btn-danger"
                  style={{
                    padding: "4px 12px",
                    backgroundColor: "rgb(220, 53, 69)",
                    color: "#fff",
                    fontFamily: "Calibri",
                    textAlign: "center",
                    lineHeight: "24px",
                    border: "1px solid rgb(220, 53, 69)",
                    borderRadius: "6px",
                  }}
                  title="خارج شدن از سیستم"
                  onClick={handleLogout}
                >
                  خارج شدن از سیستم <i className="bi bi-power"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          className="m-0 p-1 w-100"
          style={{
            position: "absolute",
            top: "88px",
            left: 0,
            right: 0,
            width: "100%",
            height: "50.625px",
            margin: 0,
            padding: "4px",
            fontFamily: "Calibri",
            fontSize: "20px",
            lineHeight: "25px",
          }}
        >
          <span
            className="badge bg-success shadow m-2"
            style={{
              width: "139.375px",
              height: "26.625px",
              margin: "8px",
              padding: "5.25px 9.75px",
              backgroundColor: "rgb(25, 135, 84)",
              color: "rgb(255, 255, 255)",
              fontFamily: "Calibri",
              fontSize: "15px",
              fontWeight: 700,
              textAlign: "center",
              lineHeight: "15px",
              border: "0px none rgb(255, 255, 255)",
              borderRadius: "6px",
              boxShadow: "rgba(0, 0, 0, 0.15) 0px 8px 16px 0px",
            }}
          >
            {user?.firstName} {user?.lastName}{" "}
            <i className="bi bi-person-circle"></i>
          </span>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div
        className="d-flex justify-content-between p-3"
        style={{
          width: "100%",
          height: "70px",
          margin: 0,
          padding: "16px",
          fontFamily: "Calibri",
          fontSize: "20px",
          lineHeight: "25px",
        }}
      >
        <div
          style={{
            width: "248px",
            height: "38px",
            margin: 0,
            padding: 0,
            fontFamily: "Calibri",
            fontSize: "20px",
            lineHeight: "25px",
          }}
        >
          <button
            className={`btn btn-outline-primary ${
              activeTab === "مدیریت سیستم" ? "active" : ""
            }`}
            onClick={() => {
              setActiveTab("مدیریت سیستم");
              setActiveSidebarItem("users"); // Set to first management item
            }}
            style={{
              width: "160px",
              height: "38px",
              margin: 0,
              padding: "6px 12px",
              fontFamily: "Calibri",
              textAlign: "center",
              lineHeight: "24px",
              border: "1px solid rgb(13, 110, 253)",
              borderRadius: activeTab === "مدیریت سیستم" ? "6px" : "6px",
              backgroundColor:
                activeTab === "مدیریت سیستم"
                  ? "rgb(13, 110, 253)"
                  : "transparent",
              color:
                activeTab === "مدیریت سیستم"
                  ? "rgb(255, 255, 255)"
                  : "rgb(13, 110, 253)",
            }}
            title="مدیریت سیستم"
          >
            مدیریت سیستم
          </button>
          <button
            className={`btn btn-outline-primary ${
              activeTab === "گزارشات" ? "active" : ""
            }`}
            onClick={() => {
              setActiveTab("گزارشات");
              setActiveReport("parking-status"); // Set to parking status (first tab)
            }}
            style={{
              width: "87.9688px",
              height: "38px",
              margin: 0,
              padding: "6px 12px",
              color: "rgb(13, 110, 253)",
              fontFamily: "Calibri",
              textAlign: "center",
              lineHeight: "24px",
              border: "1px solid rgb(13, 110, 253)",
              borderRadius: "6px",
              backgroundColor:
                activeTab === "گزارشات" ? "rgb(13, 110, 253)" : "transparent",
              color:
                activeTab === "گزارشات"
                  ? "rgb(255, 255, 255)"
                  : "rgb(13, 110, 253)",
            }}
            title="گزارشات"
          >
            گزارشات
          </button>
        </div>

        {/* Notification Buttons */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            alignItems: "center",
            fontFamily: "Calibri",
            fontSize: "20px",
            lineHeight: "25px",
          }}
        >
          <button
            className="btn btn-outline-primary position-relative"
            onClick={() => handleNotificationClick("newEntries")}
            disabled={notificationLoading}
            style={{
              width: "180px",
              height: "38px",
              margin: "0px 4px",
              padding: "6px 12px",
              color: "rgb(13, 110, 253)",
              fontFamily: "Calibri",
              textAlign: "center",
              lineHeight: "24px",
              border: "1px solid rgb(13, 110, 253)",
              borderRadius: "6px",
              backgroundColor: "transparent",
              cursor: notificationLoading ? "not-allowed" : "pointer",
              opacity: notificationLoading ? 0.6 : 1,
            }}
            title="موتر های تازه وارد شده"
          >
            موتر های تازه وارد شده
            <span
              className="position-absolute top-0 start-0 translate-middle badge rounded-pill bg-danger"
              style={{
                position: "absolute",
                top: "0px",
                left: "10px",
                transform: "translate(-50%, -50%)",
                width: "33px",
                height: "20px",
                margin: 0,
                padding: "4px 8px",
                backgroundColor: "rgb(220, 53, 69)",
                color: "rgb(255, 255, 255)",
                fontFamily: "Calibri",
                fontSize: "12px",
                fontWeight: 700,
                textAlign: "center",
                lineHeight: "12px",
                border: "0px none rgb(255, 255, 255)",
                borderRadius: "800px",
              }}
            >
              {notificationCounts.inCarCount}
            </span>
          </button>

          <button
            className="btn btn-outline-primary position-relative"
            onClick={() => handleNotificationClick("newExits")}
            disabled={notificationLoading}
            style={{
              width: "186px",
              height: "38px",
              margin: "0px 4px",
              padding: "6px 12px",
              color: "rgb(13, 110, 253)",
              fontFamily: "Calibri",
              textAlign: "center",
              lineHeight: "24px",
              border: "1px solid rgb(13, 110, 253)",
              borderRadius: "6px",
              backgroundColor: "transparent",
              cursor: notificationLoading ? "not-allowed" : "pointer",
              opacity: notificationLoading ? 0.6 : 1,
            }}
            title="موتر های تازه خارج شده"
          >
            موتر های تازه خارج شده
            <span
              className="position-absolute top-0 start-0 translate-middle badge rounded-pill bg-danger"
              style={{
                position: "absolute",
                top: "0px",
                left: "10px",
                transform: "translate(-50%, -50%)",
                width: "39px",
                height: "20px",
                margin: 0,
                padding: "4px 8px",
                backgroundColor: "rgb(220, 53, 69)",
                color: "rgb(255, 255, 255)",
                fontFamily: "Calibri",
                fontSize: "12px",
                fontWeight: 700,
                textAlign: "center",
                lineHeight: "12px",
                border: "0px none rgb(255, 255, 255)",
                borderRadius: "800px",
              }}
            >
              {notificationCounts.outCarCount}
            </span>
          </button>

          <button
            className="btn btn-outline-primary position-relative"
            onClick={() => handleNotificationClick("ignored")}
            disabled={notificationLoading}
            style={{
              width: "189px",
              height: "38px",
              margin: "0px 4px",
              padding: "6px 12px",
              color: "rgb(13, 110, 253)",
              fontFamily: "Calibri",
              textAlign: "center",
              lineHeight: "24px",
              border: "1px solid rgb(13, 110, 253)",
              borderRadius: "6px",
              backgroundColor: "transparent",
              cursor: notificationLoading ? "not-allowed" : "pointer",
              opacity: notificationLoading ? 0.6 : 1,
            }}
            title="موترهای صرف نظر شده"
          >
            موترهای صرف نظر شده
            <span
              className="position-absolute top-0 start-0 translate-middle badge rounded-pill bg-danger"
              style={{
                position: "absolute",
                top: "0px",
                left: "10px",
                transform: "translate(-50%, -50%)",
                width: "21px",
                height: "20px",
                margin: 0,
                padding: "4px 8px",
                backgroundColor: "rgb(220, 53, 69)",
                color: "rgb(255, 255, 255)",
                fontFamily: "Calibri",
                fontSize: "12px",
                fontWeight: 700,
                textAlign: "center",
                lineHeight: "12px",
                border: "0px none rgb(255, 255, 255)",
                borderRadius: "800px",
              }}
            >
              {notificationCounts.rejectCarCount}
            </span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div
        style={{
          width: "100vw",
          margin: 0,
          padding: 0,
          fontFamily: "Calibri",
          fontSize: "20px",
          lineHeight: "25px",
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
        }}
      >
        <div
          className="row m-0"
          style={{
            display: "flex",
            width: "100%",
            flex: 1,
          }}
        >
          {/* Sidebar: Show different content based on active tab */}
          <div
            style={{
              width: sidebarCollapsed ? 80 : 300,
              margin: 0,
              padding: 0,
              transition: "width 0.2s cubic-bezier(.4,0,.2,1)",
            }}
          >
            <Sidebar
              navigationItems={
                activeTab === "گزارشات" ? reportsItems : sidebarItems
              }
              currentComponent={
                activeTab === "گزارشات" ? activeReport : activeSidebarItem
              }
              onNavigate={handleSidebarItemClick}
              collapsed={sidebarCollapsed}
              onToggle={() => setSidebarCollapsed((c) => !c)}
              sidebarTitle={activeTab}
            />
          </div>
          {/* Main Content Area */}
          <div
            style={{
              flex: 1,
              margin: 0,
              marginTop: "8px",
              padding: 0,
              fontFamily: "Calibri",
              fontSize: "20px",
              lineHeight: "25px",
              transition: "all 0.2s cubic-bezier(.4,0,.2,1)",
            }}
          >
            {renderContent()}
          </div>
        </div>
        {/* Footer */}
        <div
          className="row m-0 p-0 w-100 display-6 text-light bg-dark text-center"
          style={{
            width: "100%",
            height: "27.1875px",
            margin: 0,
            padding: 0,
            backgroundColor: "rgb(33, 37, 41)",
            color: "rgb(248, 249, 250)",
            fontFamily: "Calibri",
            fontSize: "40px",
            fontWeight: 300,
            textAlign: "center",
            lineHeight: "48px",
            border: "0px none rgb(248, 249, 250)",
          }}
        >
          <div
            className="col-md-12 h6"
            style={{
              width: "100vw",
              height: "19.1875px",
              margin: "0px 0px 8px",
              padding: "0px 12px",
              color: "rgb(248, 249, 250)",
              fontFamily: "Calibri",
              fontWeight: 500,
              textAlign: "center",
              lineHeight: "19.2px",
              border: "0px none rgb(248, 249, 250)",
            }}
          >
            <span
              dir="ltr"
              style={{
                color: "rgb(248, 249, 250)",
                fontFamily: "Calibri",
                fontWeight: 500,
                textAlign: "center",
                lineHeight: "19.2px",
                border: "0px none rgb(248, 249, 250)",
              }}
            >
              Copyright © 2025 by{" "}
              <a
                className="link-light"
                href="https://ariadelta.af"
                target="_blank"
                rel="noopener noreferrer"
                title="Aria Delta Consulting Group"
                style={{
                  color: "rgb(248, 249, 250)",
                  fontFamily: "Calibri",
                  fontWeight: 500,
                  textAlign: "center",
                  lineHeight: "19.2px",
                  border: "0px none rgb(248, 249, 250)",
                }}
              >
                Aria Delta Consulting Group
              </a>{" "}
              All rights reserved.
            </span>
          </div>
        </div>
      </div>

      {/* Notification Modal */}
      <NotificationModal
        isOpen={notificationModal.isOpen}
        onClose={closeNotificationModal}
        type={notificationModal.type}
        count={
          notificationModal.type === "newEntries"
            ? notificationCounts.inCarCount
            : notificationModal.type === "newExits"
            ? notificationCounts.outCarCount
            : notificationModal.type === "ignored"
            ? notificationCounts.rejectCarCount
            : 0
        }
        title={notificationModal.title}
      />
    </div>
  );
};

export default Layout;
