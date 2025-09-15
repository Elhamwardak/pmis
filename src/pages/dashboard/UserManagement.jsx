import React, { useState, useEffect, useCallback } from "react";
import apiService from "../../services/apiService";
import "../../assets/css/table-oldmenu1.css";
import Notification from "../../components/ui/notification";
import Pagination from "../../components/ui/Pagination";
import * as XLSX from "xlsx";

const USERS_PER_PAGE = 25;

// Helper to convert English digits to Persian
function toPersianDigits(str) {
  return String(str).replace(/[0-9]/g, (d) =>
    String.fromCharCode(d.charCodeAt(0) + 1728)
  );
}

// Define roles with IDs based on backend role permissions
const ROLES_CONFIG = {
  // User Management - Limited role checks in backend (AuthController)
  userManagement: {
    id: null, // No role check for core user management operations
    code: "userManagement", // Code used in backend
    name: "مدیریت کاربران",
    permissions: ["view", "insert", "update", "delete"],
  },
  userNotifications: {
    id: 17, // Role 17 - User notifications (used in AuthController.getOutUser, getNotificationStats)
    code: "userNotifications", // Code used in backend
    name: "اعلانات کاربران",
    permissions: ["view"],
  },

  // Income Management - Each operation has its own role ID
  incomeView: {
    id: 13, // Role 13 - View income (used in IncomeController.getAll, getById)
    code: "incomeView", // Code used in backend
    name: "مشاهده عواید",
    permissions: ["view"],
  },
  incomeInsert: {
    id: 14, // Role 14 - Insert income (used in IncomeController.save)
    code: "incomeInsert", // Code used in backend
    name: "ایجاد عواید",
    permissions: ["insert"],
  },
  incomeUpdate: {
    id: 15, // Role 15 - Update income (used in IncomeController.save)
    code: "incomeUpdate", // Code used in backend
    name: "ویرایش عواید",
    permissions: ["update"],
  },
  incomeDelete: {
    id: 15, // Role 15 - Delete income (used in IncomeController.delete)
    code: "incomeDelete", // Code used in backend
    name: "حذف عواید",
    permissions: ["delete"],
  },
  incomeApprove: {
    id: 16, // Role 16 - Approve income (used in IncomeController.approve)
    code: "incomeApprove", // Code used in backend
    name: "تایید عواید",
    permissions: ["approve"],
  },

  // Parking Type Management - Each operation has its own role ID
  parkingTypeView: {
    id: 4, // Role 4 - View parking types (used in ParkingTypeController.getAll)
    code: "parkingTypeView", // Code used in backend
    name: "مشاهده نوعیت پارکینگ",
    permissions: ["view"],
  },
  parkingTypeInsert: {
    id: 5, // Role 5 - Insert parking types (used in ParkingTypeController.save)
    code: "parkingTypeInsert", // Code used in backend
    name: "ایجاد نوعیت پارکینگ",
    permissions: ["insert"],
  },
  parkingTypeUpdate: {
    id: 6, // Role 6 - Update parking types (used in ParkingTypeController.save)
    code: "parkingTypeUpdate", // Code used in backend
    name: "ویرایش نوعیت پارکینگ",
    permissions: ["update"],
  },

  // Car Type Management - Each operation has its own role ID
  carTypeView: {
    id: 7, // Role 7 - View car types (used in CarTypeController.getAll)
    code: "carTypeView", // Code used in backend
    name: "مشاهده نوعیت موترها",
    permissions: ["view"],
  },
  carTypeInsert: {
    id: 8, // Role 8 - Insert car types (used in CarTypeController.save)
    code: "carTypeInsert", // Code used in backend
    name: "ایجاد نوعیت موترها",
    permissions: ["insert"],
  },
  carTypeUpdate: {
    id: 9, // Role 9 - Update car types (used in CarTypeController.save)
    code: "carTypeUpdate", // Code used in backend
    name: "ویرایش نوعیت موترها",
    permissions: ["update"],
  },

  // Car Type Fee Management - Each operation has its own role ID
  carTypeFeeView: {
    id: 10, // Role 10 - View car type fees (used in CarTypeFeeController.getAll - commented out)
    code: "carTypeFeeView", // Code used in backend
    name: "مشاهده نرخ نوعیت موترها",
    permissions: ["view"],
  },
  carTypeFeeInsert: {
    id: 11, // Role 11 - Insert car type fees (used in CarTypeFeeController.save)
    code: "carTypeFeeInsert", // Code used in backend
    name: "ایجاد نرخ نوعیت موترها",
    permissions: ["insert"],
  },
  carTypeFeeUpdate: {
    id: 12, // Role 12 - Update car type fees (used in CarTypeFeeController.save)
    code: "carTypeFeeUpdate", // Code used in backend
    name: "ویرایش نرخ نوعیت موترها",
    permissions: ["update"],
  },

  // Reports - Each report has its own role ID
  parkingStatusReport: {
    id: 17, // Role 17 - Parking status reports (used in ReportController.totalParkingStatusBillStatusTrue, totalParkingStatusBillStatusFalse, pakingStatus, getAllCarDetails)
    code: "parkingStatusReport", // Code used in backend
    name: "گزارشات وضعیت پارکینگ",
    permissions: ["view"],
  },
  parkingStatusByCarType: {
    id: 18, // Role 18 - Parking status by car type reports (used in ReportController.parkingStatusCartypeTrue, parkingStatusCartypeFalse)
    code: "parkingStatusByCarType", // Code used in backend
    name: "گزارشات وضعیت پارکینگ بر اساس نوعیت موتر",
    permissions: ["view"],
  },
  employeeShiftReport: {
    id: 19, // Role 19 - Employee shift performance reports (used in ReportController.userStatusWorkInShift, userStatusWorkOutShift)
    code: "employeeShiftReport", // Code used in backend
    name: "گزارشات عملکرد کارمندان در شیفت",
    permissions: ["view"],
  },
  dailyIncomeReport: {
    id: 20, // Role 20 - Daily income reports (used in ReportController.dailyIncomeUserBase)
    code: "dailyIncomeReport", // Code used in backend
    name: "گزارشات عواید روزانه",
    permissions: ["view"],
  },
  detailedReports: {
    id: 21, // Role 21 - Detailed reports (used in ReportController.report type 1)
    code: "detailedReports", // Code used in backend
    name: "گزارشات تفصیلی",
    permissions: ["view"],
  },
  carTypeReports: {
    id: 22, // Role 22 - Car type reports (used in ReportController.report type 2)
    code: "carTypeReports", // Code used in backend
    name: "گزارشات نوعیت موترها",
    permissions: ["view"],
  },
  analysisReports: {
    id: 28, // Role 28 - Analysis reports (used in ReportController.recordAnalysis - commented out)
    code: "analysisReports", // Code used in backend
    name: "گزارشات تحلیلی",
    permissions: ["view"],
  },
};

const UserManagement = () => {
  const [allUsers, setAllUsers] = useState([]); // Store all users data
  const [filteredUsers, setFilteredUsers] = useState([]); // Store filtered users for display
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    user_type: "0",
    status: true,
    password: "",
  });
  const [saving, setSaving] = useState(false);
  const [notif, setNotif] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [rolePermissions, setRolePermissions] = useState({
    // User Management - Limited role checks in backend (AuthController)
    userManagement: {
      view: false,
      insert: false,
      update: false,
      delete: false,
    },
    userNotifications: false,

    // Income Management - Each operation has its own role ID
    incomeView: false,
    incomeInsert: false,
    incomeUpdate: false,
    incomeDelete: false,
    incomeApprove: false,

    // Parking Type Management - Each operation has its own role ID
    parkingTypeView: false,
    parkingTypeInsert: false,
    parkingTypeUpdate: false,

    // Car Type Management - Each operation has its own role ID
    carTypeView: false,
    carTypeInsert: false,
    carTypeUpdate: false,

    // Car Type Fee Management - Each operation has its own role ID
    carTypeFeeView: false,
    carTypeFeeInsert: false,
    carTypeFeeUpdate: false,

    // Reports - Each report has its own role ID
    parkingStatusReport: false,
    parkingStatusByCarType: false,
    employeeShiftReport: false,
    dailyIncomeReport: false,
    detailedReports: false,
    carTypeReports: false,
    analysisReports: false,
  });
  const [hasRolePermissions, setHasRolePermissions] = useState(false);

  // Pagination state
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [pageSize] = useState(USERS_PER_PAGE);

  // Get all users for client-side search
  const fetchUsers = useCallback(async () => {
    try {
      console.log("Fetching users with params:", {
        pageNo: page,
        perPage: pageSize,
        search: search.trim() || "",
      });

      const response = await apiService.getAllUsers({
        pageNo: page, // Use current page instead of always page 1
        perPage: pageSize, // Use pageSize instead of 1000
        search: search.trim() || "", // Include search parameter
      });

      console.log("API Response:", response);

      let usersData = [];
      let paginationData = null;

      if (Array.isArray(response)) {
        usersData = response;
        // If response is array, calculate pagination manually
        paginationData = {
          total: response.length,
          per_page: pageSize,
          current_page: 1,
          last_page: Math.ceil(response.length / pageSize),
        };
      } else if (response && response.data) {
        usersData = response.data || [];
        // Backend returns pagination data directly in response, not in nested pagination object
        paginationData = {
          total: response.total,
          per_page: response.per_page,
          current_page: response.current_page,
          last_page: response.last_page,
        };
      } else if (response && response.success) {
        usersData = response.data || [];
        paginationData = {
          total: response.total,
          per_page: response.per_page,
          current_page: response.current_page,
          last_page: response.last_page,
        };
      } else {
        usersData = response || [];
        // If no pagination data, calculate manually
        paginationData = {
          total: usersData.length,
          per_page: pageSize,
          current_page: 1,
          last_page: Math.ceil(usersData.length / pageSize),
        };
      }

      // Load roles for each user
      const usersWithRoles = await Promise.all(
        usersData.map(async (user) => {
          try {
            // You can add an API call here to fetch user roles
            // const userRoles = await apiService.getUserRoles(user.id);
            // return { ...user, roles: userRoles };
            return { ...user, roles: [] }; // Placeholder for now
          } catch (error) {
            console.warn(`Failed to load roles for user ${user.id}:`, error);
            return { ...user, roles: [] };
          }
        })
      );

      setAllUsers(usersWithRoles);
      setFilteredUsers(usersWithRoles);

      // Update pagination state from backend response
      if (paginationData) {
        console.log("Pagination Data:", paginationData);
        setTotalRecords(paginationData.total || usersWithRoles.length);
        setTotalPages(
          paginationData.last_page ||
            Math.ceil(usersWithRoles.length / pageSize)
        );
        setPage(paginationData.current_page || 1);
      } else {
        console.log("No pagination data found, using fallback");
        setTotalRecords(usersWithRoles.length);
        setTotalPages(Math.ceil(usersWithRoles.length / pageSize));
      }
    } catch (err) {
      console.error("Error fetching users:", err);
      setAllUsers([]);
      setFilteredUsers([]);
      setTotalRecords(0);
      setTotalPages(1);
      setPage(1);
    }
  }, [page, search, pageSize]);

  // Fetch users when page or search changes
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]); // Remove fetchUsers from dependencies to prevent infinite loop

  useEffect(() => {
    // Initial load
    fetchUsers();
  }, [fetchUsers]);

  // Pagination controls
  const handlePageChange = (newPage) => {
    setPage(newPage);
    // fetchUsers will be called automatically due to useEffect dependency
  };

  // Handle search with debouncing
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);
    setPage(1); // Reset to first page when searching
  };

  // Open modal for add
  const handleAdd = () => {
    setEditingUser(null);
    setForm({
      name: "",
      email: "",
      phone: "",
      user_type: "0",
      status: true,
      password: "",
    });
    // Reset role permissions for new user
    setRolePermissions({
      // User Management - Limited role checks in backend (AuthController)
      userManagement: {
        view: false,
        insert: false,
        update: false,
        delete: false,
      },
      userNotifications: false,

      // Income Management - Each operation has its own role ID
      incomeView: false,
      incomeInsert: false,
      incomeUpdate: false,
      incomeDelete: false,
      incomeApprove: false,

      // Parking Type Management - Each operation has its own role ID
      parkingTypeView: false,
      parkingTypeInsert: false,
      parkingTypeUpdate: false,

      // Car Type Management - Each operation has its own role ID
      carTypeView: false,
      carTypeInsert: false,
      carTypeUpdate: false,

      // Car Type Fee Management - Each operation has its own role ID
      carTypeFeeView: false,
      carTypeFeeInsert: false,
      carTypeFeeUpdate: false,

      // Reports - Each report has its own role ID
      parkingStatusReport: false,
      parkingStatusByCarType: false,
      employeeShiftReport: false,
      dailyIncomeReport: false,
      detailedReports: false,
      carTypeReports: false,
      analysisReports: false,
    });
    setHasRolePermissions(false);
    setShowModal(true);
  };
  // Open modal for edit
  const handleEdit = async (user) => {
    setEditingUser(user);
    setForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      user_type: user.user_type ? String(user.user_type) : "0",
      status: user.status === "1" || user.status === 1,
      password: "",
    });

    // Load user roles if user has ID
    if (user.id) {
      try {
        // You can add an API call here to fetch user roles
        // const userRoles = await apiService.getUserRoles(user.id);
        // setRolePermissions(userRoles);
        // setHasRolePermissions(true);

        // For now, we'll use the roles from the user object if available
        if (user.roles && user.roles.length > 0) {
          setHasRolePermissions(true);
          // You can convert roles back to rolePermissions format here
        }
      } catch (error) {
        console.warn("Failed to load user roles:", error);
      }
    }

    setShowModal(true);
  };
  // Handle form change
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;

    // Convert English digits to Persian digits for phone numbers
    let processedValue = value;
    if (name === "phone") {
      processedValue = value.replace(/[0-9]/g, (d) =>
        String.fromCharCode(d.charCodeAt(0) + 1728)
      );
    }

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : processedValue,
    }));
  };
  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Validate required fields
      if (!form.name.trim()) {
        throw new Error("اسم کاربر الزامی است");
      }
      if (!form.email.trim()) {
        throw new Error("اسم کاربر (ایمیل) الزامی است");
      }
      if (!form.phone.trim()) {
        throw new Error("شماره تماس الزامی است");
      }

      // Validate phone number format (Persian digits)
      const phoneRegex = /^[\u06F0-\u06F9]+$/;
      if (!phoneRegex.test(form.phone.replace(/\s/g, ""))) {
        throw new Error("شماره تماس باید به ارقام فارسی وارد شود");
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(form.email)) {
        throw new Error("فرمت ایمیل صحیح نیست");
      }

      // Prepare user data with roles
      const userData = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        user_type: form.user_type,
        status: form.status ? "1" : "0",
      };

      // Add password for new users
      if (!editingUser) {
        if (!form.password.trim()) {
          throw new Error("رمز عبور برای کاربر جدید الزامی است");
        }
        if (form.password.length < 6) {
          throw new Error("رمز عبور باید حداقل ۶ کاراکتر باشد");
        }
        userData.password = form.password;
      }

      // Add ID for editing existing user
      if (editingUser && editingUser.id) {
        userData.id = editingUser.id;
      }

      // Add roles to user data if any are selected
      if (hasRolePermissions) {
        const selectedRoles = [];

        // Convert rolePermissions to simple format for backend
        Object.entries(rolePermissions).forEach(([category, permissions]) => {
          if (typeof permissions === "object") {
            // For object permissions (like userManagement, parkingManagement, etc.)
            const hasAnyPermission = Object.values(permissions).some(
              (val) => val === true
            );
            if (hasAnyPermission) {
              selectedRoles.push({
                role_id: ROLES_CONFIG[category]?.id || 0,
                role_code: ROLES_CONFIG[category]?.code || category,
                role_name: category,
                permissions: JSON.stringify(permissions), // Convert to string for backend
              });
            }
          } else if (permissions === true) {
            // For boolean permissions (like reports)
            selectedRoles.push({
              role_id: ROLES_CONFIG[category]?.id || 0,
              role_code: ROLES_CONFIG[category]?.code || category,
              role_name: category,
              permissions: JSON.stringify({ view: true }),
            });
          }
        });

        userData.roles = selectedRoles;
        console.log("User data with roles:", userData);
      }

      // Save user with roles in single API call
      const userResponse = await apiService.saveUser(userData);

      if (!userResponse.success) {
        throw new Error(userResponse.message || "خطا در ذخیره کاربر");
      }

      // Show success message
      if (hasRolePermissions) {
        const roleCount = userData.roles ? userData.roles.length : 0;
        setNotif({
          message: `کاربر با موفقیت ذخیره شد. ${roleCount} نقش نیز ذخیره شد.`,
          type: "success",
        });
      } else {
        setNotif({
          message: "کاربر با موفقیت ذخیره شد",
          type: "success",
        });
      }

      await fetchUsers(); // Refresh all data
      setShowModal(false);

      // Only show default success message if no role-specific message was shown
      if (!hasRolePermissions) {
        setNotif({ message: "کاربر با موفقیت ذخیره شد", type: "success" });
      }
    } catch (err) {
      setNotif({ message: err.message || "خطا در ذخیره کاربر", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  // Handle role permissions change
  const handleRolePermissionChange = (category, permission, value) => {
    setRolePermissions((prev) => {
      const newPermissions =
        typeof prev[category] === "object"
          ? {
              ...prev,
              [category]: {
                ...prev[category],
                [permission]: value,
              },
            }
          : {
              ...prev,
              [category]: value,
            };

      // Check if any permissions are set to true
      const hasAnyPermissions = Object.values(newPermissions).some(
        (permission) => {
          if (typeof permission === "object") {
            return Object.values(permission).some((val) => val === true);
          }
          return permission === true;
        }
      );

      console.log("Role permission changed:", { category, permission, value });
      console.log("New permissions:", newPermissions);
      console.log("Has any permissions:", hasAnyPermissions);

      setHasRolePermissions(hasAnyPermissions);
      return newPermissions;
    });
  };

  // Get selected roles as text for display
  const getSelectedRolesText = () => {
    const selectedRoles = [];

    Object.entries(rolePermissions).forEach(([category, permissions]) => {
      if (typeof permissions === "object") {
        const hasAnyPermission = Object.values(permissions).some(
          (val) => val === true
        );
        if (hasAnyPermission) {
          selectedRoles.push(ROLES_CONFIG[category]?.name || category);
        }
      } else if (permissions === true) {
        selectedRoles.push(ROLES_CONFIG[category]?.name || category);
      }
    });

    return selectedRoles.join(", ");
  };

  // Handle role modal submit
  const handleRoleSubmit = async () => {
    try {
      console.log("Role modal submit - rolePermissions:", rolePermissions);

      // Check if any permissions are selected
      const hasAnyPermissions = Object.values(rolePermissions).some(
        (permission) => {
          if (typeof permission === "object") {
            return Object.values(permission).some((val) => val === true);
          }
          return permission === true;
        }
      );

      console.log("Has any permissions:", hasAnyPermissions);

      if (!hasAnyPermissions) {
        setNotif({
          message: "لطفا حداقل یک مجوز را انتخاب کنید",
          type: "warning",
        });
        return;
      }

      // If we're in the middle of creating a user, just close the modal
      // The role will be saved when the user is saved
      if (!editingUser) {
        setHasRolePermissions(true);
        setShowRoleModal(false);
        setNotif({
          message: "نقش کاربر انتخاب شد. لطفا کاربر را ذخیره کنید",
          type: "success",
        });
        return;
      }

      // For existing users, we need to update their roles
      const userId = editingUser?.id;
      if (userId) {
        // Prepare user data with updated roles
        const userData = {
          id: userId,
          roles: [],
        };

        // Convert rolePermissions to simple format for backend
        Object.entries(rolePermissions).forEach(([category, permissions]) => {
          if (typeof permissions === "object") {
            // For object permissions (like userManagement, parkingManagement, etc.)
            const hasAnyPermission = Object.values(permissions).some(
              (val) => val === true
            );
            if (hasAnyPermission) {
              userData.roles.push({
                role_id: ROLES_CONFIG[category]?.id || 0,
                role_code: ROLES_CONFIG[category]?.code || category,
                role_name: category,
                permissions: JSON.stringify(permissions), // Convert to string for backend
              });
            }
          } else if (permissions === true) {
            // For boolean permissions (like reports)
            userData.roles.push({
              role_id: ROLES_CONFIG[category]?.id || 0,
              role_code: ROLES_CONFIG[category]?.code || category,
              role_name: category,
              permissions: JSON.stringify({ view: true }),
            });
          }
        });

        // Update user with new roles
        const userResponse = await apiService.saveUser(userData);

        if (userResponse.success) {
          const roleCount = userData.roles.length;
          setNotif({
            message: `کاربر با موفقیت به‌روزرسانی شد. ${roleCount} نقش نیز ذخیره شد.`,
            type: "success",
          });
        } else {
          throw new Error(userResponse.message || "خطا در به‌روزرسانی کاربر");
        }
      } else {
        setNotif({
          message: "لطفا ابتدا کاربر را ذخیره کنید",
          type: "warning",
        });
        return;
      }

      setShowRoleModal(false);
    } catch (err) {
      setNotif({
        message: err.message || "خطا در ذخیره نقش کاربر",
        type: "error",
      });
    }
  };

  // Export to Excel function
  const exportToExcel = () => {
    try {
      // Use filtered data for export
      const exportData = filteredUsers.map((user, index) => ({
        شماره: index + 1,
        اسم: user.name || "",
        "شماره تماس": toPersianDigits(user.phone || ""),
        "نوعیت کاربر":
          user.user_type === "1"
            ? "ادمین"
            : user.user_type === "2"
            ? "اپراتور ورود"
            : user.user_type === "3"
            ? "اپراتور خروج"
            : user.user_type === "4"
            ? "ویوئر"
            : "کاربر عادی",
        حالت: user.status === "1" || user.status === 1 ? "فعال" : "غیرفعال",
        ایمیل: user.email || "",
      }));

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = [
        { wch: 8 }, // شماره
        { wch: 20 }, // اسم
        { wch: 15 }, // شماره تماس
        { wch: 15 }, // نوعیت کاربر
        { wch: 10 }, // حالت
        { wch: 25 }, // ایمیل
      ];
      worksheet["!cols"] = columnWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, "کاربران");

      // Generate filename with current date
      const now = new Date();
      const dateStr = now.toLocaleDateString("fa-IR").replace(/\//g, "-");
      const timeStr = now.toLocaleTimeString("fa-IR").replace(/:/g, "-");
      const filename = `کاربران_${dateStr}_${timeStr}.xlsx`;

      // Save file
      XLSX.writeFile(workbook, filename);

      setNotif({ message: "فایل اکسل با موفقیت دانلود شد", type: "success" });
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      setNotif({ message: "خطا در دانلود فایل اکسل", type: "error" });
    }
  };

  return (
    <div
      style={{ minHeight: "100vh", background: "#f4f6fa", padding: "32px 0" }}
    >
      {notif && (
        <Notification
          message={notif.message}
          type={notif.type}
          onClose={() => setNotif(null)}
        />
      )}
      <div style={{ width: "100%", margin: "0 auto", padding: "0 32px" }}>
        <div className="row m-0">
          <div className="col-12 d-flex justify-content-between align-items-center">
            <div style={{ position: "relative" }}>
              <input
                className="form-control"
                id="search"
                placeholder="جستجو"
                value={search}
                onChange={handleSearchChange}
                style={{
                  display: "block",
                  width: 220, // تغییر عرض به ۲۲۰ پیکسل
                  height: 38,
                  margin: 0,
                  padding: "6px 12px",
                  backgroundColor: "#fff",
                  color: "#212529",
                  fontFamily: "Calibri",
                  lineHeight: "24px",
                  border: "1px solid #dee2e6",
                  borderRadius: 6,
                }}
                title="جستجو"
                type="text"
              />
              {search && filteredUsers.length === 0 && (
                <div className="tooltip-search">نتیجه‌ای یافت نشد</div>
              )}
              {search && filteredUsers.length > 0 && (
                <div className="tooltip-search">
                  {filteredUsers.length} نتیجه یافت شد
                </div>
              )}
            </div>
            <div>
              <button
                className="btn btn-primary m-1"
                title="کاربر "
                onClick={handleAdd}
              >
                <i className="bi bi-plus"></i> کاربر
              </button>
              <button
                className="btn btn-primary m-1"
                title="اکسل"
                onClick={exportToExcel}
              >
                <i className="bi bi-file-earmark-excel"></i>
              </button>
              <button
                className="btn btn-primary m-1"
                title="بارگذاری مجدد"
                onClick={fetchUsers}
              >
                <i className="bi bi-arrow-clockwise"></i>
              </button>
            </div>
          </div>
        </div>
        <div
          style={{
            background: "#fff",
            borderRadius: 8,
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            padding: 24,
            marginTop: 24,
          }}
        >
          <div className="d-flex justify-content-between">
            <div></div>
          </div>
          <div style={{ overflow: "auto" }}>
            <table className="table border border-1 border-dark-subtle mt-4 table-hover">
              <thead>
                <tr>
                  <th>#</th>
                  <th>اسم</th>
                  <th>شماره تماس</th>
                  <th>نوعیت کاربر</th>
                  <th>نقش‌ها</th>
                  <th>حالت</th>
                  <th>عملیه</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, idx) => (
                  <tr key={user.id || idx}>
                    <td>{idx + 1 + (page - 1) * pageSize}</td>
                    <td>{user.name}</td>
                    <td>{toPersianDigits(user.phone)}</td>
                    <td>
                      {user.user_type === "1"
                        ? "ادمین"
                        : user.user_type === "2"
                        ? "اپراتور ورود"
                        : user.user_type === "3"
                        ? "اپراتور خروج"
                        : user.user_type === "4"
                        ? "ویوئر"
                        : "کاربر عادی"}
                    </td>
                    <td>
                      <span
                        className="badge bg-info"
                        style={{ fontSize: "11px" }}
                      >
                        {user.roles ? user.roles.join(", ") : "بدون نقش"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          user.status === "1" || user.status === 1
                            ? "bg-success"
                            : "bg-warning"
                        }`}
                      >
                        {user.status === "1" || user.status === 1
                          ? "فعال"
                          : "غیرفعال"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-outline-primary"
                        title="ویرایش"
                        onClick={() => handleEdit(user)}
                      >
                        <i className="bi bi-pencil-square"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Pagination controls */}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            totalRecords={totalRecords}
            pageSize={pageSize}
          />
          {/* Modal for add/edit user */}
          {showModal && (
            <div
              className="modal fade show"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.3)",
                position: "fixed",
                top: 0,
                left: 0,
                width: "100vw",
                height: "100vh",
                zIndex: 1050,
              }}
              tabIndex="-1"
            >
              <div
                className="modal-dialog"
                style={{ maxWidth: 480, width: "100%" }}
              >
                <div
                  className="modal-content"
                  style={{
                    fontFamily: "Calibri",
                    background: "#fff",
                    borderRadius: 8,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    padding: 0,
                  }}
                >
                  {/* Blue Header */}
                  <div
                    className="modal-header d-flex"
                    style={{
                      borderBottom: "1px solid #dee2e6",
                      borderRadius: "8px 8px 0 0",
                      background: "#007bff",
                      padding: "16px 24px",
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <h5
                      className="modal-title"
                      style={{
                        fontFamily: "Calibri",
                        fontSize: 22,
                        fontWeight: 700,
                        color: "#fff",
                        margin: 0,
                      }}
                    >
                      کاربر
                    </h5>
                    <span
                      style={{
                        fontSize: 28,
                        color: "#fff",
                        cursor: "pointer",
                        marginRight: 8,
                        marginLeft: 0,
                        lineHeight: 1,
                        userSelect: "none",
                      }}
                      onClick={() => setShowModal(false)}
                      aria-label="بستن"
                      title="بستن"
                    >
                      &times;
                    </span>
                  </div>
                  <form onSubmit={handleSubmit}>
                    <div
                      className="modal-body"
                      style={{ padding: "24px 24px 8px 24px" }}
                    >
                      {/* اسم */}
                      <div className="mb-3" style={{ marginBottom: 24 }}>
                        <label
                          className="form-label"
                          style={{
                            fontFamily: "Calibri",
                            fontSize: 18,
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          اسم{" "}
                          <span style={{ color: "red", marginRight: "4px" }}>
                            *
                          </span>
                        </label>
                        <input
                          className="form-control"
                          style={{
                            borderRadius: 6,
                            fontFamily: "Calibri",
                            fontSize: 18,
                            padding: "8px 12px",
                          }}
                          name="name"
                          value={form.name}
                          onChange={handleFormChange}
                          required
                        />
                      </div>

                      {/* اسم کاربر */}
                      <div className="mb-3" style={{ marginBottom: 24 }}>
                        <label
                          className="form-label"
                          style={{
                            fontFamily: "Calibri",
                            fontSize: 18,
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          اسم کاربر{" "}
                          <span style={{ color: "red", marginRight: "4px" }}>
                            *
                          </span>
                        </label>
                        <input
                          className="form-control"
                          style={{
                            borderRadius: 6,
                            fontFamily: "Calibri",
                            fontSize: 18,
                            padding: "8px 12px",
                          }}
                          name="email"
                          type="text"
                          value={form.email}
                          onChange={handleFormChange}
                          required
                          placeholder="example@domain.com"
                        />
                      </div>

                      {/* شماره تماس */}
                      <div className="mb-3" style={{ marginBottom: 24 }}>
                        <label
                          className="form-label"
                          style={{
                            fontFamily: "Calibri",
                            fontSize: 18,
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          شماره تماس{" "}
                          <span style={{ color: "red", marginRight: "4px" }}>
                            *
                          </span>
                        </label>
                        <input
                          className="form-control"
                          style={{
                            borderRadius: 6,
                            fontFamily: "Calibri",
                            fontSize: 18,
                            padding: "8px 12px",
                          }}
                          name="phone"
                          value={form.phone}
                          onChange={handleFormChange}
                          required
                          placeholder="۰۷۷۰۱۲۳۴۵۶"
                          dir="rtl"
                          inputMode="numeric"
                        />
                      </div>

                      {/* نوعیت کاربر */}
                      <div className="mb-3" style={{ marginBottom: 24 }}>
                        <label
                          className="form-label"
                          style={{
                            fontFamily: "Calibri",
                            fontSize: 18,
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          نوعیت کاربر{" "}
                          <span style={{ color: "red", marginRight: "4px" }}>
                            *
                          </span>
                        </label>
                        <select
                          className="form-select"
                          style={{
                            borderRadius: 6,
                            fontFamily: "Calibri",
                            fontSize: 18,
                            padding: "8px 12px",
                          }}
                          name="user_type"
                          value={form.user_type}
                          onChange={handleFormChange}
                          required
                        >
                          <option value="0">کاربر عادی</option>
                          <option value="1">ادمین</option>
                          <option value="2">اپراتور ورود</option>
                          <option value="3">اپراتور خروج</option>
                          <option value="4">ویوئر</option>
                        </select>
                      </div>

                      {/* حالت */}
                      <div className="mb-3" style={{ marginBottom: 24 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <label
                              className="form-label"
                              style={{
                                fontFamily: "Calibri",
                                fontSize: 18,
                                display: "flex",
                                alignItems: "center",
                              }}
                            >
                              حالت{" "}
                              <span
                                style={{ color: "red", marginRight: "4px" }}
                              >
                                *
                              </span>
                            </label>
                            <select
                              className="form-select"
                              style={{
                                borderRadius: 6,
                                fontFamily: "Calibri",
                                fontSize: 18,
                                padding: "8px 12px",
                              }}
                              name="status"
                              value={form.status ? "1" : "0"}
                              onChange={(e) =>
                                setForm((prev) => ({
                                  ...prev,
                                  status: e.target.value === "1",
                                }))
                              }
                              required
                            >
                              <option value="1">فعال</option>
                              <option value="0">غیرفعال</option>
                            </select>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn"
                          style={{
                            borderRadius: 6,
                            fontFamily: "Calibri",
                            fontSize: 16,
                            padding: "8px 16px",
                            backgroundColor: hasRolePermissions
                              ? "#28a745"
                              : "#007bff",
                            color: "#fff",
                            border: "none",
                            marginTop: "24px",
                            marginLeft: "12px",
                          }}
                          onClick={() => setShowRoleModal(true)}
                        >
                          <i
                            className={`bi ${
                              hasRolePermissions
                                ? "bi-shield-check-fill"
                                : "bi-shield-check"
                            }`}
                          ></i>
                          نقش کاربر{" "}
                          {hasRolePermissions && (
                            <span style={{ fontSize: "12px" }}>
                              (انتخاب شده)
                            </span>
                          )}
                          {hasRolePermissions && (
                            <div
                              style={{
                                fontSize: "10px",
                                marginTop: "4px",
                                opacity: 0.8,
                              }}
                            >
                              {getSelectedRolesText()}
                            </div>
                          )}
                        </button>
                      </div>

                      {/* رمز عبور - only for new users */}
                      {!editingUser && (
                        <div className="mb-3" style={{ marginBottom: 24 }}>
                          <label
                            className="form-label"
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 18,
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            رمز عبور{" "}
                            <span style={{ color: "red", marginRight: "4px" }}>
                              *
                            </span>
                          </label>
                          <input
                            className="form-control"
                            style={{
                              borderRadius: 6,
                              fontFamily: "Calibri",
                              fontSize: 18,
                              padding: "8px 12px",
                            }}
                            name="password"
                            value={form.password}
                            onChange={handleFormChange}
                            required
                            type="password"
                            minLength={6}
                          />
                        </div>
                      )}
                    </div>
                    <div
                      className="modal-footer"
                      style={{
                        borderTop: "1px solid #dee2e6",
                        borderRadius: "0 0 8px 8px",
                        padding: "16px 24px",
                        background: "#f8f9fa",
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{
                          borderRadius: 6,
                          fontFamily: "Calibri",
                          fontSize: 18,
                          minWidth: 100,
                          backgroundColor: "#6c757d",
                          color: "#fff",
                          border: "none",
                        }}
                        onClick={() => setShowModal(false)}
                      >
                        بستن
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        style={{
                          borderRadius: 6,
                          fontFamily: "Calibri",
                          fontSize: 18,
                          minWidth: 100,
                          backgroundColor: "#007bff",
                          color: "#fff",
                          border: "none",
                        }}
                        disabled={saving}
                      >
                        {saving ? "در حال ذخیره..." : "ثبت"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Role Management Modal */}
          {showRoleModal && (
            <div
              className="modal fade show"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.3)",
                position: "fixed",
                top: 0,
                left: 0,
                width: "100vw",
                height: "100vh",
                zIndex: 1050,
              }}
              tabIndex="-1"
            >
              <div
                className="modal-dialog"
                style={{ maxWidth: 800, width: "100%", maxHeight: "90vh" }}
              >
                <div
                  className="modal-content"
                  style={{
                    fontFamily: "Calibri",
                    background: "#fff",
                    borderRadius: 8,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    padding: 0,
                    maxHeight: "90vh",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  {/* Blue Header */}
                  <div
                    className="modal-header d-flex"
                    style={{
                      borderBottom: "1px solid #dee2e6",
                      borderRadius: "8px 8px 0 0",
                      background: "#007bff",
                      padding: "16px 24px",
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <h5
                      className="modal-title"
                      style={{
                        fontFamily: "Calibri",
                        fontSize: 22,
                        fontWeight: 700,
                        color: "#fff",
                        margin: 0,
                      }}
                    >
                      نقش کاربر
                    </h5>
                    <span
                      style={{
                        fontSize: 28,
                        color: "#fff",
                        cursor: "pointer",
                        marginRight: 8,
                        marginLeft: 0,
                        lineHeight: 1,
                        userSelect: "none",
                      }}
                      onClick={() => setShowRoleModal(false)}
                      aria-label="بستن"
                      title="بستن"
                    >
                      &times;
                    </span>
                  </div>

                  {/* Modal Body with Scroll */}
                  <div
                    className="modal-body"
                    style={{
                      padding: "24px",
                      overflowY: "auto",
                      flex: 1,
                      maxHeight: "calc(90vh - 140px)",
                    }}
                  >
                    {/* System Management Section */}
                    <div style={{ marginBottom: "24px" }}>
                      <h6
                        style={{
                          fontFamily: "Calibri",
                          fontSize: 18,
                          fontWeight: 700,
                          color: "#333",
                          marginBottom: "16px",
                          textAlign: "right",
                        }}
                      >
                        مدیریت سیستم
                      </h6>

                      {/* User Management */}
                      <div
                        style={{
                          background: "#f8f9fa",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.userManagement.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["Update", "Insert", "View"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.userManagement[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "userManagement",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Parking Type Management */}
                      <div
                        style={{
                          background: "#e3f2fd",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.parkingTypeView.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["View"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.parkingTypeView[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "parkingTypeView",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Parking Type Insert */}
                      <div
                        style={{
                          background: "#f8f9fa",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.parkingTypeInsert.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["Insert"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.parkingTypeInsert[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "parkingTypeInsert",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Parking Type Update */}
                      <div
                        style={{
                          background: "#e3f2fd",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.parkingTypeUpdate.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["Update"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.parkingTypeUpdate[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "parkingTypeUpdate",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Car Type View */}
                      <div
                        style={{
                          background: "#f8f9fa",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.carTypeView.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["View"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.carTypeView[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "carTypeView",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Car Type Insert */}
                      <div
                        style={{
                          background: "#e3f2fd",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.carTypeInsert.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["Insert"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.carTypeInsert[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "carTypeInsert",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Car Type Update */}
                      <div
                        style={{
                          background: "#f8f9fa",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.carTypeUpdate.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["Update"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.carTypeUpdate[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "carTypeUpdate",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Car Type Fee View */}
                      <div
                        style={{
                          background: "#e3f2fd",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.carTypeFeeView.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["View"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.carTypeFeeView[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "carTypeFeeView",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Car Type Fee Insert */}
                      <div
                        style={{
                          background: "#f8f9fa",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.carTypeFeeInsert.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["Insert"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.carTypeFeeInsert[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "carTypeFeeInsert",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Car Type Fee Update */}
                      <div
                        style={{
                          background: "#e3f2fd",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.carTypeFeeUpdate.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["Update"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.carTypeFeeUpdate[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "carTypeFeeUpdate",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Income View */}
                      <div
                        style={{
                          background: "#f8f9fa",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.incomeView.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["View"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.incomeView[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "incomeView",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Income Insert */}
                      <div
                        style={{
                          background: "#e3f2fd",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.incomeInsert.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["Insert"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.incomeInsert[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "incomeInsert",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Income Update */}
                      <div
                        style={{
                          background: "#f8f9fa",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.incomeUpdate.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["Update"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.incomeUpdate[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "incomeUpdate",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Income Delete */}
                      <div
                        style={{
                          background: "#e3f2fd",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.incomeDelete.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["Delete"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.incomeDelete[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "incomeDelete",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Income Approve */}
                      <div
                        style={{
                          background: "#f8f9fa",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • {ROLES_CONFIG.incomeApprove.name}
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "24px",
                            justifyContent: "flex-end",
                          }}
                        >
                          {["Approve"].map((permission) => (
                            <label
                              key={permission}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions.incomeApprove[
                                    permission.toLowerCase()
                                  ]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    "incomeApprove",
                                    permission.toLowerCase(),
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 14,
                                  color: "#333",
                                }}
                              >
                                {permission}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Reports Section */}
                    <div style={{ marginBottom: "24px" }}>
                      <h6
                        style={{
                          fontFamily: "Calibri",
                          fontSize: 18,
                          fontWeight: 700,
                          color: "#333",
                          marginBottom: "16px",
                          textAlign: "right",
                        }}
                      >
                        گزارشات
                      </h6>

                      {/* Daily Reports */}
                      <div
                        style={{
                          background: "#f8f9fa",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • گزارشات روزانه
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "16px",
                            justifyContent: "flex-end",
                            flexWrap: "wrap",
                          }}
                        >
                          {[
                            "حالت و وضعیت پارکینگ",
                            "حالت و وضعیت از نوعیت موتر های پارک شده",
                            "حالت و وضعیت از کارکرد کارمندان شیفت وردی و خروجی پارکینگ",
                            "عواید روزانه",
                          ].map((report) => (
                            <label
                              key={report}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                                minWidth: "200px",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions[report.replace(/\s+/g, "")]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    report.replace(/\s+/g, ""),
                                    undefined,
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 12,
                                  color: "#333",
                                }}
                              >
                                {report}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Reports */}
                      <div
                        style={{
                          background: "#e3f2fd",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: "Calibri",
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#333",
                            }}
                          >
                            • گزارشات
                          </span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "16px",
                            justifyContent: "flex-end",
                            flexWrap: "wrap",
                          }}
                        >
                          {[
                            "گزارشات عابدادای",
                            "گزارش از نوعیت موتر های پارک شده",
                            "گزارش نفنبش",
                          ].map((report) => (
                            <label
                              key={report}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                                minWidth: "200px",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions[report.replace(/\s+/g, "")]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    report.replace(/\s+/g, ""),
                                    undefined,
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 12,
                                  color: "#333",
                                }}
                              >
                                {report}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Additional Reports/Controls */}
                      <div
                        style={{
                          background: "#f8f9fa",
                          padding: "12px 16px",
                          borderRadius: 6,
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            gap: "16px",
                            justifyContent: "flex-end",
                            flexWrap: "wrap",
                          }}
                        >
                          {[
                            "لست موتر های وارد شده",
                            "لست موتر های خارج شده",
                            "لست مونرهای صرف نظر شده",
                            "صلاحیت صرف نظر کرده موثر های وارد شده",
                            "کنترول راهبند",
                          ].map((control) => (
                            <label
                              key={control}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                                minWidth: "200px",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={
                                  rolePermissions[control.replace(/\s+/g, "")]
                                }
                                onChange={(e) =>
                                  handleRolePermissionChange(
                                    control.replace(/\s+/g, ""),
                                    undefined,
                                    e.target.checked
                                  )
                                }
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  cursor: "pointer",
                                }}
                              />
                              <span
                                style={{
                                  fontFamily: "Calibri",
                                  fontSize: 12,
                                  color: "#333",
                                }}
                              >
                                {control}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div
                    className="modal-footer"
                    style={{
                      borderTop: "1px solid #dee2e6",
                      borderRadius: "0 0 8px 8px",
                      padding: "16px 24px",
                      background: "#f8f9fa",
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{
                        borderRadius: 6,
                        fontFamily: "Calibri",
                        fontSize: 18,
                        minWidth: 100,
                        backgroundColor: "#6c757d",
                        color: "#fff",
                        border: "none",
                      }}
                      onClick={() => setShowRoleModal(false)}
                    >
                      بستن
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{
                        borderRadius: 6,
                        fontFamily: "Calibri",
                        fontSize: 18,
                        minWidth: 100,
                        backgroundColor: "#007bff",
                        color: "#fff",
                        border: "none",
                      }}
                      onClick={handleRoleSubmit}
                    >
                      ثبت
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
