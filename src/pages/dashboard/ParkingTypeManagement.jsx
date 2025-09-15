import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import apiService from "../../services/apiService";
import { useFees } from "../../hooks/useFees";
import { useCarTypes } from "../../hooks/useCarTypes";
import Notification from "../../components/ui/notification";
import Pagination from "../../components/ui/Pagination";
import * as XLSX from "xlsx";

// Search bar style (copied from UserManagement.jsx)
const searchBarStyle = {
  display: "block",
  width: 220,
  height: 38,
  margin: 0,
  padding: "6px 12px",
  backgroundColor: "#fff",
  color: "#212529",
  fontFamily: "Calibri",
  lineHeight: "24px",
  border: "1px solid #dee2e6",
  borderRadius: 6,
};

/**
 * Parking Type Management Component
 * Manages parking zones and types with full API integration
 */
const ParkingTypeManagement = () => {
  const { user, hasPermission } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [notif, setNotif] = useState(null);

  // Data states - store all data for client-side search
  const [allFees, setAllFees] = useState([]); // Store all fees data
  const [filteredFees, setFilteredFees] = useState([]); // Store filtered fees for display
  const [filter, setFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingFee, setEditingFee] = useState(null);
  const [formData, setFormData] = useState({
    car_type_id: "",
    free_time_minute: "",
    fee: "",
    time_minute: "",
    remark: "",
    status: true,
  });
  const [carTypes, setCarTypes] = useState([]);

  // Pagination state
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Use apiService directly instead of hooks for better pagination control
  const { getAllCarTypes } = useCarTypes();

  // Import useFees for save operations
  const { saveFee, changeFeeStatus, deleteFee } = useFees();

  // Client-side search functionality
  useEffect(() => {
    if (filter.trim() === "") {
      setFilteredFees(allFees);
    } else {
      const searchLower = filter.toLowerCase();
      const filtered = allFees.filter((fee) => {
        return (
          (fee.cat_type || "").toLowerCase().includes(searchLower) ||
          (fee.free_time_minute || "").toString().includes(searchLower) ||
          (fee.fee || "").toString().includes(searchLower) ||
          (fee.time_minute || "").toString().includes(searchLower) ||
          (fee.remark || "").toLowerCase().includes(searchLower) ||
          (fee.status || "").toString().includes(searchLower)
        );
      });
      setFilteredFees(filtered);
    }
    setPage(1); // Reset to first page when searching
  }, [filter, allFees]);

  // Pagination - use client-side pagination
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const pagedFees = filteredFees.slice(startIndex, endIndex);

  // Update pagination when filtered data changes
  useEffect(() => {
    setTotalRecords(filteredFees.length);
    setTotalPages(Math.ceil(filteredFees.length / pageSize));
  }, [filteredFees, pageSize]);

  useEffect(() => {
    loadCarTypeFees();
    loadCarTypesForSelect();
  }, []); // Only load once on mount

  /**
   * Load parking types from API
   */
  const loadCarTypeFees = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Get all data for client-side search
      const response = await apiService.getAllCarTypeFees({
        pageNo: 1,
        perPage: 1000, // Get all data for client-side search
        search: "", // No server-side search
      });

      let allFeesData = [];

      if (Array.isArray(response)) {
        allFeesData = response;
      } else if (response && response.success) {
        allFeesData = response.data || [];
      } else if (response && response.data) {
        allFeesData = response.data || [];
      } else {
        allFeesData = response || [];
      }

      // Store all data and calculate pagination
      setAllFees(allFeesData);
      setFilteredFees(allFeesData);

      console.log(
        `Debug: Total records: ${allFeesData.length}, Page size: ${pageSize}`
      );
    } catch (err) {
      setError(err.message || "خطا در بارگذاری انواع پارکینگ");
    } finally {
      setIsLoading(false);
    }
  };

  const loadCarTypesForSelect = async () => {
    try {
      const data = await getAllCarTypes();
      setCarTypes(Array.isArray(data) ? data : []);
    } catch (e) {
      setCarTypes([]);
    }
  };

  // Pagination handler
  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const data = {
        ...formData,
        id: editingFee?.id,
        status: formData.status ? 1 : 0,
      };
      const response = await saveFee(data); // use saveFee instead of saveCarTypeFee
      if (response) {
        setSuccess(
          editingFee
            ? "نرخ کتکوری با موفقیت به‌روزرسانی شد"
            : "نرخ کتکوری با موفقیت ایجاد شد"
        );
        setNotif({ message: "عملیات با موفقیت انجام شد", type: "success" });
        setFormData({
          car_type_id: "",
          free_time_minute: "",
          fee: "",
          time_minute: "",
          remark: "",
          status: true,
        });
        setEditingFee(null);
        setShowModal(false);
        loadCarTypeFees(); // Refresh all data
      } else {
        setError(response?.message || "خطا در ذخیره نرخ کتکوری");
      }
    } catch (err) {
      setError(err.message || "خطا در ذخیره نرخ کتکوری");
      setNotif({
        message: err.message || "خطا در ذخیره نرخ کتکوری",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Toggle parking type status
   */
  const handleToggleStatus = async (feeId, currentStatus) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await changeFeeStatus(feeId, !currentStatus);

      if (response.success) {
        setSuccess("وضعیت نوع پارکینگ با موفقیت تغییر یافت");
        loadCarTypeFees(); // Refresh all data
      } else {
        setError(response.message || "خطا در تغییر وضعیت");
      }
    } catch (err) {
      setError(err.message || "خطا در تغییر وضعیت");
      setNotif({ message: err.message || "خطا در تغییر وضعیت", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Edit parking type
   */
  const handleEdit = (fee) => {
    setEditingFee(fee);
    setFormData({
      car_type_id: fee.car_type_id || "",
      free_time_minute: fee.free_time_minute || "",
      fee: fee.fee || "",
      time_minute: fee.time_minute || "",
      remark: fee.remark || "",
      status:
        fee.status === 1 ||
        fee.status === "1" ||
        fee.status === true ||
        fee.status === "active",
    });
    setShowModal(true);
  };

  /**
   * Get status badge
   */
  const getStatusBadge = (status) => {
    return status ? (
      <span
        style={{
          backgroundColor: "#d4edda",
          color: "#155724",
          padding: "4px 8px",
          borderRadius: "4px",
          fontSize: "12px",
        }}
      >
        فعال
      </span>
    ) : (
      <span
        style={{
          backgroundColor: "#f8d7da",
          color: "#721c24",
          padding: "4px 8px",
          borderRadius: "4px",
          fontSize: "12px",
        }}
      >
        غیرفعال
      </span>
    );
  };

  // Helper to get car type name by id
  const getCarTypeName = (id) => {
    const ct = carTypes.find((c) => String(c.id) === String(id));
    return ct ? ct.type : "-";
  };

  // Export to Excel function
  const exportToExcel = () => {
    try {
      // Use filtered data for export
      const exportData = filteredFees.map((fee, index) => ({
        شماره: index + 1,
        "نوعیت کتکوری": getCarTypeName(fee.car_type_id),
        "مقدار زمان رایگان": `${fee.free_time_minute || "-"} دقیقه`,
        نرخ: fee.fee || "-",
        "مقدار زمان": `${fee.time_minute || "-"} دقیقه`,
        توضیحات: fee.remark || "-",
        حالت:
          fee.status === 1 ||
          fee.status === "1" ||
          fee.status === true ||
          fee.status === "active"
            ? "فعال"
            : "غیرفعال",
      }));

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = [
        { wch: 8 }, // شماره
        { wch: 20 }, // نوعیت کتکوری
        { wch: 20 }, // مقدار زمان رایگان
        { wch: 15 }, // نرخ
        { wch: 15 }, // مقدار زمان
        { wch: 30 }, // توضیحات
        { wch: 12 }, // حالت
      ];
      worksheet["!cols"] = columnWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, "نوع پارکینگ");

      // Generate filename with current date
      const now = new Date();
      const dateStr = now.toLocaleDateString("fa-IR").replace(/\//g, "-");
      const timeStr = now.toLocaleTimeString("fa-IR").replace(/:/g, "-");
      const filename = `نوع_پارکینگ_${dateStr}_${timeStr}.xlsx`;

      // Save file
      XLSX.writeFile(workbook, filename);

      setNotif({
        message: "فایل اکسل نوع پارکینگ با موفقیت دانلود شد",
        type: "success",
      });
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      setNotif({
        message: "خطا در دانلود فایل اکسل نوع پارکینگ",
        type: "error",
      });
    }
  };

  if (!hasPermission("manage_parking_types")) {
    return (
      <div
        style={{
          padding: "24px",
          direction: "rtl",
          textAlign: "right",
        }}
      >
        <div
          style={{
            backgroundColor: "#f8d7da",
            color: "#721c24",
            padding: "16px",
            borderRadius: "8px",
            border: "1px solid #f5c6cb",
          }}
        >
          <h3 style={{ margin: "0 0 8px 0" }}>دسترسی محدود</h3>
          <p style={{ margin: "0" }}>شما مجوز دسترسی به این بخش را ندارید.</p>
        </div>
      </div>
    );
  }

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
            {/* Search bar (menu4 style) */}
            <div style={{ position: "relative" }}>
              <input
                className="form-control"
                id="search"
                placeholder="جستجو نرخ کتگوری"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                style={searchBarStyle}
                title="جستجو"
                type="text"
              />
              <>
                {filter && pagedFees.length === 0 && (
                  <div className="tooltip-search">نتیجه‌ای یافت نشد</div>
                )}
                {filter && pagedFees.length > 0 && (
                  <div className="tooltip-search">
                    {filteredFees.length} نتیجه یافت شد
                  </div>
                )}
              </>
            </div>
            <div>
              <button
                className="btn btn-primary m-1"
                title="افزودن نوع پارکینگ"
                onClick={() => {
                  setEditingFee(null);
                  setFormData({
                    car_type_id: "",
                    free_time_minute: "",
                    fee: "",
                    time_minute: "",
                    remark: "",
                    status: true,
                  });
                  setShowModal(true);
                }}
              >
                <i className="bi bi-plus"></i> نوع پارکینگ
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
                onClick={loadCarTypeFees}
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
          {/* Error/Success Messages */}
          {error && (
            <div
              style={{
                backgroundColor: "#f8d7da",
                color: "#721c24",
                padding: "16px",
                borderRadius: "8px",
                border: "1px solid #f5c6cb",
                marginBottom: "24px",
              }}
            >
              {error}
            </div>
          )}

          {success && (
            <div
              style={{
                backgroundColor: "#d4edda",
                color: "#155724",
                padding: "16px",
                borderRadius: "8px",
                border: "1px solid #c3e6cb",
                marginBottom: "24px",
              }}
            >
              {success}
            </div>
          )}

          {/* Parking Types List */}
          <div
            className="border border-1 shadow container mt-4 p-2 bg-light"
            style={{ width: "100%" }}
          >
            <div style={{ overflow: "auto" }}>
              <table
                className="table border border-1 border-dark-subtle mt-4 table-hover mb-0"
                style={{
                  width: "100%",
                  minWidth: 0,
                  fontFamily: "Calibri",
                  fontSize: 20,
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: "rgba(13, 110, 253, 0.6)" }}>
                    <th
                      style={{
                        color: "#fff",
                        fontWeight: 700,
                        textAlign: "right",
                        border: "1px solid #fff",
                      }}
                    >
                      #
                    </th>
                    <th
                      style={{
                        color: "#fff",
                        fontWeight: 700,
                        textAlign: "right",
                        border: "1px solid #fff",
                      }}
                    >
                      نوعیت کتکوری
                    </th>
                    <th
                      style={{
                        color: "#fff",
                        fontWeight: 700,
                        textAlign: "right",
                        border: "1px solid #fff",
                      }}
                    >
                      مقدار زمان رایگان
                    </th>
                    <th
                      style={{
                        color: "#fff",
                        fontWeight: 700,
                        textAlign: "right",
                        border: "1px solid #fff",
                      }}
                    >
                      نرخ
                    </th>
                    <th
                      style={{
                        color: "#fff",
                        fontWeight: 700,
                        textAlign: "right",
                        border: "1px solid #fff",
                      }}
                    >
                      مقدار زمان
                    </th>
                    <th
                      style={{
                        color: "#fff",
                        fontWeight: 700,
                        textAlign: "right",
                        border: "1px solid #fff",
                      }}
                    >
                      توضیحات
                    </th>
                    <th
                      style={{
                        color: "#fff",
                        fontWeight: 700,
                        textAlign: "right",
                        border: "1px solid #fff",
                      }}
                    >
                      حالت
                    </th>
                    <th
                      style={{
                        color: "#fff",
                        fontWeight: 700,
                        textAlign: "right",
                        border: "1px solid #fff",
                      }}
                    >
                      عملیه
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan="8"
                        style={{
                          textAlign: "center",
                          fontFamily: "Calibri",
                          fontSize: 20,
                        }}
                      >
                        <div
                          className="spinner-border text-primary"
                          role="status"
                        >
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      </td>
                    </tr>
                  ) : pagedFees.length === 0 ? (
                    <tr>
                      <td
                        colSpan="8"
                        style={{
                          textAlign: "center",
                          fontFamily: "Calibri",
                          fontSize: 20,
                        }}
                      >
                        هیچ داده‌ای موجود نیست.
                      </td>
                    </tr>
                  ) : (
                    pagedFees.map((fee, idx) => (
                      <tr
                        key={fee.id}
                        style={{
                          textAlign: "right",
                          fontFamily: "Calibri",
                          fontSize: 20,
                          lineHeight: "25px",
                        }}
                      >
                        <td>{startIndex + idx + 1}</td>
                        <td>{getCarTypeName(fee.car_type_id)}</td>
                        <td>{fee.free_time_minute ?? "-"} دقیقه</td>
                        <td>{fee.fee ?? "-"}</td>
                        <td>{fee.time_minute ?? "-"} دقیقه</td>
                        <td>{fee.remark ?? "-"}</td>
                        <td>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "2px 12px",
                              borderRadius: 12,
                              background:
                                fee.status === 1 ||
                                fee.status === "1" ||
                                fee.status === true ||
                                fee.status === "active"
                                  ? "#28a745"
                                  : "#ffc107",
                              color: "#fff",
                              fontWeight: 700,
                            }}
                          >
                            {fee.status === 1 ||
                            fee.status === "1" ||
                            fee.status === true ||
                            fee.status === "active"
                              ? "فعال"
                              : "غیرفعال"}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-outline-info btn-sm m-1"
                            title="ویرایش"
                            onClick={() => handleEdit(fee)}
                          >
                            <i
                              className="bi bi-pencil-square"
                              style={{ color: "#0dcaf0" }}
                            ></i>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              totalRecords={totalRecords}
              pageSize={pageSize}
            />
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
            }}
          >
            <div
              style={{
                backgroundColor: "#fff",
                borderRadius: "8px",
                padding: "24px",
                width: "500px",
                maxWidth: "90vw",
              }}
            >
              <h3
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  margin: "0 0 16px 0",
                }}
              >
                {editingFee ? "ویرایش نرخ کتکوری" : "افزودن نرخ کتکوری جدید"}
              </h3>
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "16px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontWeight: "500",
                    }}
                  >
                    نوعیت کتکوری *
                  </label>
                  <select
                    required
                    value={formData.car_type_id}
                    onChange={(e) =>
                      setFormData({ ...formData, car_type_id: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #ced4da",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                  >
                    <option value="">انتخاب کنید</option>
                    {carTypes.map((ct) => (
                      <option key={ct.id} value={ct.id}>
                        {ct.type}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontWeight: "500",
                    }}
                  >
                    مقدار زمان رایگان (دقیقه) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.free_time_minute}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        free_time_minute: e.target.value,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #ced4da",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                  />
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontWeight: "500",
                    }}
                  >
                    نرخ *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.fee}
                    onChange={(e) =>
                      setFormData({ ...formData, fee: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #ced4da",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                  />
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontWeight: "500",
                    }}
                  >
                    مقدار زمان (دقیقه) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.time_minute}
                    onChange={(e) =>
                      setFormData({ ...formData, time_minute: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #ced4da",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                  />
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "4px",
                      fontWeight: "500",
                    }}
                  >
                    توضیحات
                  </label>
                  <input
                    type="text"
                    value={formData.remark}
                    onChange={(e) =>
                      setFormData({ ...formData, remark: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #ced4da",
                      borderRadius: "6px",
                      fontSize: "14px",
                    }}
                  />
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.checked })
                      }
                    />
                    فعال
                  </label>
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    justifyContent: "flex-end",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: "#6c757d",
                      color: "#fff",
                      border: "none",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "14px",
                    }}
                  >
                    لغو
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: "#0d6efd",
                      color: "#fff",
                      border: "none",
                      borderRadius: "6px",
                      cursor: isLoading ? "not-allowed" : "pointer",
                      fontSize: "14px",
                      opacity: isLoading ? 0.6 : 1,
                    }}
                  >
                    {isLoading
                      ? "در حال ذخیره..."
                      : editingFee
                      ? "به‌روزرسانی"
                      : "ذخیره"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParkingTypeManagement;
