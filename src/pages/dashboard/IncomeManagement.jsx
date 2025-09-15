import React, { useState, useEffect } from "react";
import "../../assets/css/style4.css";
import "../../assets/css/styles-PQSSKWV3.css";
import apiService from "../../services/apiService";
import { useIncome } from "../../hooks/useIncome";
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

const USERS_PER_PAGE = 25;

function toPersianDigits(str) {
  return String(str).replace(/[0-9]/g, (d) =>
    String.fromCharCode(d.charCodeAt(0) + 1728)
  );
}

const IncomeManagement = () => {
  const { saveIncome, loading: hookLoading, error } = useIncome();
  const { carTypes, loadCarTypes } = useCarTypes();
  const [allData, setAllData] = useState([]); // Store all data
  const [filteredData, setFilteredData] = useState([]); // Store filtered data for display
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    car_type_id: "",
    start_date: "",
    end_date: "",
    income: "",
    remark: "",
    status: true,
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notif, setNotif] = useState(null);

  // Pagination state
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [pageSize] = useState(USERS_PER_PAGE);

  useEffect(() => {
    loadCarTypes();
  }, [loadCarTypes]);

  // Fetch all income data from backend on mount and after save
  const fetchData = async () => {
    setLoading(true);
    try {
      console.log("Fetching all income data");
      const response = await apiService.getAllIncome({
        pageNo: 1,
        perPage: 1000, // Get all data for client-side search
        search: "", // No server-side search
      });

      console.log("Income API response:", response);

      let incomeData = [];

      if (Array.isArray(response)) {
        incomeData = response;
      } else if (response && response.data) {
        incomeData = response.data || [];
      } else if (response && response.success) {
        incomeData = response.data || [];
      } else {
        incomeData = response || [];
      }

      console.log("Processed income data:", incomeData);

      const mappedData = (incomeData || []).map((item) => ({
        id: item.id,
        car_type_id: item.car_type_id,
        car_type_type: item.type || item.car_type_type || "نامشخص",
        start_date: item.start_date || item.startDate || "",
        end_date: item.end_date || item.endDate || "",
        income: item.income || item.amount || 0,
        remark: item.remark || item.description || "",
        status:
          item.status === 1 || item.status === true || item.status === "فعال"
            ? "فعال"
            : "غیرفعال",
      }));

      console.log("Mapped data:", mappedData);
      setAllData(mappedData);
      setFilteredData(mappedData);
      setTotalRecords(mappedData.length);
      setTotalPages(Math.ceil(mappedData.length / pageSize));
    } catch (e) {
      console.error("Error fetching income data:", e);
      setAllData([]);
      setFilteredData([]);
      setTotalRecords(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Client-side search functionality
  useEffect(() => {
    if (search.trim() === "") {
      setFilteredData(allData);
    } else {
      const searchLower = search.toLowerCase();
      const filtered = allData.filter((item) => {
        return (
          (item.car_type_type || "").toLowerCase().includes(searchLower) ||
          (item.start_date || "").toLowerCase().includes(searchLower) ||
          (item.end_date || "").toLowerCase().includes(searchLower) ||
          (item.income || "").toString().includes(searchLower) ||
          (item.remark || "").toLowerCase().includes(searchLower) ||
          (item.status || "").toLowerCase().includes(searchLower)
        );
      });
      setFilteredData(filtered);
    }
    setPage(1); // Reset to first page when searching
  }, [search, allData]);

  // Pagination - use client-side pagination
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const pagedData = filteredData.slice(startIndex, endIndex);

  // Update pagination when filtered data changes
  useEffect(() => {
    setTotalRecords(filteredData.length);
    setTotalPages(Math.ceil(filteredData.length / pageSize));
  }, [filteredData, pageSize]);

  console.log("Current pagedData:", pagedData);
  console.log("Current loading state:", loading);

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleAdd = () => {
    setForm({
      car_type_id: "",
      start_date: "",
      end_date: "",
      income: "",
      remark: "",
      status: true,
    });
    setShowModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Add/Edit submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      // Map form fields to backend fields
      const payload = {
        id: form.id,
        car_type_id: form.car_type_id,
        start_date: form.start_date,
        end_date: form.end_date,
        income: form.income,
        remark: form.remark,
        status: form.status ? 1 : 0,
      };
      await saveIncome(payload);
      await fetchData(); // Refresh all data
      setShowModal(false);
      setNotif({ message: "عملیات با موفقیت انجام شد", type: "success" });
    } catch (err) {
      setFormError(err.message || "خطا در ذخیره عواید");
      setNotif({ message: err.message || "خطا در ذخیره عواید", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  // Edit handler
  const handleEdit = (row) => {
    setForm({
      id: row.id,
      car_type_id: row.car_type_id,
      start_date: row.start_date,
      end_date: row.end_date,
      income: row.income,
      remark: row.remark,
      status: row.status === "فعال",
    });
    setShowModal(true);
  };

  // Export to Excel function
  const exportToExcel = () => {
    try {
      // Use filtered data for export
      const exportData = filteredData.map((row, index) => ({
        شماره: index + 1,
        "نوعیت کتگوری": row.car_type_type || "",
        "تاریخ شروع": row.start_date || "",
        "تاریخ ختم": row.end_date || "",
        "مبلغ به افغانی": toPersianDigits(row.income || 0),
        تشریحات: row.remark || "",
        حالت: row.status || "",
      }));

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = [
        { wch: 8 }, // شماره
        { wch: 20 }, // نوعیت کتگوری
        { wch: 15 }, // تاریخ شروع
        { wch: 15 }, // تاریخ ختم
        { wch: 18 }, // مبلغ به افغانی
        { wch: 30 }, // تشریحات
        { wch: 12 }, // حالت
      ];
      worksheet["!cols"] = columnWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, "عواید");

      // Generate filename with current date
      const now = new Date();
      const dateStr = now.toLocaleDateString("fa-IR").replace(/\//g, "-");
      const timeStr = now.toLocaleTimeString("fa-IR").replace(/:/g, "-");
      const filename = `عواید_${dateStr}_${timeStr}.xlsx`;

      // Save file
      XLSX.writeFile(workbook, filename);

      setNotif({
        message: "فایل اکسل عواید با موفقیت دانلود شد",
        type: "success",
      });
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      setNotif({ message: "خطا در دانلود فایل اکسل عواید", type: "error" });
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
                placeholder="جستجو عواید"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={searchBarStyle}
                title="جستجو"
                type="text"
              />
              {search && pagedData.length === 0 && (
                <div className="tooltip-search">نتیجه‌ای یافت نشد</div>
              )}
              {search && pagedData.length > 0 && (
                <div className="tooltip-search">
                  {filteredData.length} نتیجه یافت شد
                </div>
              )}
            </div>
            <div>
              <button
                className="btn btn-primary m-1"
                style={{ minWidth: 100, borderRadius: 6 }}
                onClick={handleAdd}
              >
                <i className="bi bi-plus"></i> اضافه نمودن عواید
              </button>
              <button
                className="btn btn-primary m-1"
                style={{ minWidth: 42, borderRadius: 6 }}
                title="اکسل"
                onClick={exportToExcel}
              >
                <i className="bi bi-file-earmark-excel"></i>
              </button>
              <button
                className="btn btn-primary m-1"
                style={{ minWidth: 42, borderRadius: 6 }}
                title="بارگذاری مجدد"
                onClick={fetchData}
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
                  <th>نوعیت کتگوری</th>
                  <th>تاریخ شروع</th>
                  <th>تاریخ ختم</th>
                  <th>مبلغ به افغانی</th>
                  <th>تشریحات</th>
                  <th>حالت</th>
                  <th>عملیه</th>
                </tr>
              </thead>
              <tbody>
                {pagedData.length === 0 ? (
                  <tr>
                    <td
                      colSpan="8"
                      style={{ textAlign: "center", padding: "20px" }}
                    >
                      {loading
                        ? "در حال بارگذاری..."
                        : "هیچ داده‌ای موجود نیست."}
                    </td>
                  </tr>
                ) : (
                  pagedData.map((row, idx) => (
                    <tr key={row.id}>
                      <td>
                        {toPersianDigits(idx + 1 + (page - 1) * USERS_PER_PAGE)}
                      </td>
                      <td>{row.car_type_type}</td>
                      <td>{row.start_date}</td>
                      <td>{row.end_date}</td>
                      <td>{toPersianDigits(row.income)}</td>
                      <td>{row.remark}</td>
                      <td>
                        <span
                          className={`badge ${
                            row.status === "فعال" ? "bg-success" : "bg-warning"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-outline-primary"
                          title="ویرایش"
                          onClick={() => handleEdit(row)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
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
          {/* Modal for add/edit income */}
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
                  <div
                    className="modal-header d-flex"
                    style={{
                      borderBottom: "1px solid #dee2e6",
                      borderRadius: "8px 8px 0 0",
                      background: "#f8f9fa",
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
                        color: "#000",
                        margin: 0,
                      }}
                    >
                      {form.id ? "ویرایش عواید" : "افزودن عواید"}
                    </h5>
                    <span
                      style={{
                        fontSize: 28,
                        color: "#000",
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
                      <>
                        {formError && (
                          <div style={{ color: "red", marginBottom: 12 }}>
                            {formError}
                          </div>
                        )}
                        <div className="mb-3" style={{ marginBottom: 24 }}>
                          <label
                            className="form-label"
                            style={{ fontFamily: "Calibri", fontSize: 18 }}
                          >
                            نوعیت کتگوری
                          </label>
                          <select
                            className="form-control"
                            style={{
                              borderRadius: 6,
                              fontFamily: "Calibri",
                              fontSize: 18,
                              padding: "8px 12px",
                            }}
                            name="car_type_id"
                            value={form.car_type_id}
                            onChange={handleFormChange}
                            required
                          >
                            <option value="">انتخاب کنید</option>
                            {carTypes.map((ct) => (
                              <option key={ct.id} value={ct.id}>
                                {ct.type}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="mb-3" style={{ marginBottom: 24 }}>
                          <label
                            className="form-label"
                            style={{ fontFamily: "Calibri", fontSize: 18 }}
                          >
                            تاریخ شروع
                          </label>
                          <input
                            className="form-control"
                            style={{
                              borderRadius: 6,
                              fontFamily: "Calibri",
                              fontSize: 18,
                              padding: "8px 12px",
                            }}
                            name="start_date"
                            value={form.start_date}
                            onChange={handleFormChange}
                            required
                            type="date"
                          />
                        </div>
                        <div className="mb-3" style={{ marginBottom: 24 }}>
                          <label
                            className="form-label"
                            style={{ fontFamily: "Calibri", fontSize: 18 }}
                          >
                            تاریخ ختم
                          </label>
                          <input
                            className="form-control"
                            style={{
                              borderRadius: 6,
                              fontFamily: "Calibri",
                              fontSize: 18,
                              padding: "8px 12px",
                            }}
                            name="end_date"
                            value={form.end_date}
                            onChange={handleFormChange}
                            required
                            type="date"
                          />
                        </div>
                        <div className="mb-3" style={{ marginBottom: 24 }}>
                          <label
                            className="form-label"
                            style={{ fontFamily: "Calibri", fontSize: 18 }}
                          >
                            مبلغ به افغانی
                          </label>
                          <input
                            className="form-control"
                            style={{
                              borderRadius: 6,
                              fontFamily: "Calibri",
                              fontSize: 18,
                              padding: "8px 12px",
                            }}
                            name="income"
                            value={form.income}
                            onChange={handleFormChange}
                            required
                            type="number"
                          />
                        </div>
                        <div className="mb-3" style={{ marginBottom: 24 }}>
                          <label
                            className="form-label"
                            style={{ fontFamily: "Calibri", fontSize: 18 }}
                          >
                            تشریحات
                          </label>
                          <textarea
                            className="form-control"
                            style={{
                              borderRadius: 6,
                              fontFamily: "Calibri",
                              fontSize: 18,
                              padding: "8px 12px",
                            }}
                            name="remark"
                            value={form.remark}
                            onChange={handleFormChange}
                          />
                        </div>
                        <div
                          className="form-check mb-3"
                          style={{ marginBottom: 24 }}
                        >
                          <input
                            className="form-check-input"
                            style={{ borderRadius: 6 }}
                            type="checkbox"
                            name="status"
                            checked={form.status}
                            onChange={handleFormChange}
                            id="activeCheck"
                          />
                          <label
                            className="form-check-label"
                            htmlFor="activeCheck"
                            style={{ fontFamily: "Calibri", fontSize: 18 }}
                          >
                            فعال
                          </label>
                        </div>
                      </>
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
                        }}
                        disabled={saving}
                      >
                        {saving ? "در حال ذخیره..." : "ذخیره"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IncomeManagement;
