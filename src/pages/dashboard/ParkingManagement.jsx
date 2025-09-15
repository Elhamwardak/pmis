import React, { useState, useEffect, useCallback } from "react";
import apiService from "../../services/apiService";
import "../../assets/css/table-oldmenu1.css";
import Notification from "../../components/ui/notification";
import Pagination from "../../components/ui/Pagination";
import * as XLSX from "xlsx";

const ParkingManagement = () => {
  const [allParkings, setAllParkings] = useState([]); // Store all parking data
  const [filteredParkings, setFilteredParkings] = useState([]); // Store filtered parking data for display
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [activeParkingTypes, setActiveParkingTypes] = useState([]);
  const [notif, setNotif] = useState(null);

  // Pagination state
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [pageSize, setPageSize] = useState(5);

  // Filter state
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  // Move fetchData outside so it can be used by the reload button
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiService.getAllParkingTypes();
      console.log("Parking API response:", response);

      let parkingData = [];

      if (Array.isArray(response)) {
        parkingData = response;
      } else if (response && response.data) {
        parkingData = response.data || [];
      } else if (response && response.success) {
        parkingData = response.data || [];
      } else {
        parkingData = response || [];
      }

      console.log("Processed parking data:", parkingData);

      setAllParkings(parkingData);
      setFilteredParkings(parkingData);
      setTotalRecords(parkingData.length);
      setTotalPages(Math.ceil(parkingData.length / pageSize));
      setPage(1);
    } catch (err) {
      console.error("Error fetching parking data:", err);
      setAllParkings([]);
      setFilteredParkings([]);
      setTotalRecords(0);
      setTotalPages(1);
      setNotif({
        message: err.message || "خطا در بارگذاری داده‌ها",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [pageSize]);

  // Client-side search and filtering functionality
  useEffect(() => {
    let filtered = allParkings;

    // Apply search filter
    if (search.trim() !== "") {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter((parking) => {
        return (
          (parking.code || "").toLowerCase().includes(searchLower) ||
          (parking.total_car || "").toString().includes(searchLower) ||
          (parking.available_car || "").toString().includes(searchLower) ||
          (parking.status || "").toString().includes(searchLower)
        );
      });
    }

    // Apply status filter
    if (statusFilter !== "") {
      filtered = filtered.filter((parking) => {
        const isActive =
          parking.status === 1 ||
          parking.status === "active" ||
          parking.status === true;
        return statusFilter === "1" ? isActive : !isActive;
      });
    }

    // Apply date filter (if implemented)
    if (dateFilter !== "") {
      // Add date filtering logic here if needed
    }

    setFilteredParkings(filtered);
    setPage(1); // Reset to first page when filtering
  }, [search, statusFilter, dateFilter, allParkings]);

  // Pagination - use client-side pagination
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const pagedParkings = filteredParkings.slice(startIndex, endIndex);

  // Update pagination when filtered data changes
  useEffect(() => {
    setTotalRecords(filteredParkings.length);
    setTotalPages(Math.ceil(filteredParkings.length / pageSize));
  }, [filteredParkings, pageSize]);

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  useEffect(() => {
    const fetchActiveParkingTypes = async () => {
      try {
        const data = await apiService.getActiveParkingTypes();
        setActiveParkingTypes(data || []);
      } catch (err) {
        setActiveParkingTypes([]);
      }
    };
    fetchActiveParkingTypes();
  }, []);

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleSearch = (event) => {
    setSearch(event.target.value);
  };

  const handleStatusFilter = (event) => {
    setStatusFilter(event.target.value);
  };

  const handleDateFilter = (event) => {
    setDateFilter(event.target.value);
  };

  // Export to Excel function
  const exportToExcel = () => {
    try {
      // Use filtered data for export
      const exportData = filteredParkings.map((type, index) => ({
        شماره: index + 1,
        "کد پارکینگ": type.code || "-",
        "گنجایش کل": type.total_car || "-",
        "تعداد جای خالی": type.available_car || "-",
        حالت: type.status === "active" ? "فعال" : "غیرفعال",
      }));

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = [
        { wch: 8 }, // شماره
        { wch: 20 }, // کد پارکینگ
        { wch: 15 }, // گنجایش کل
        { wch: 18 }, // تعداد جای خالی
        { wch: 12 }, // حالت
      ];
      worksheet["!cols"] = columnWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, "پارکینگ‌ها");

      // Generate filename with current date
      const now = new Date();
      const dateStr = now.toLocaleDateString("fa-IR").replace(/\//g, "-");
      const timeStr = now.toLocaleTimeString("fa-IR").replace(/:/g, "-");
      const filename = `پارکینگ‌ها_${dateStr}_${timeStr}.xlsx`;

      // Save file
      XLSX.writeFile(workbook, filename);

      setNotif({
        message: "فایل اکسل پارکینگ‌ها با موفقیت دانلود شد",
        type: "success",
      });
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      setNotif({
        message: "خطا در دانلود فایل اکسل پارکینگ‌ها",
        type: "error",
      });
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f4f6fa",
        padding: "32px 0",
        fontFamily: "Calibri",
      }}
    >
      {notif && (
        <Notification
          message={notif.message}
          type={notif.type}
          onClose={() => setNotif(null)}
        />
      )}
      <div style={{ width: "100%", margin: "0 auto", padding: "0 32px" }}>
        {/* Filters */}
        <div
          style={{
            width: "100%",
            margin: 0,
            padding: 0,
            background: "#fff",
            borderRadius: 8,
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            marginTop: 24,
            padding: "24px",
          }}
        >
          <h3
            style={{
              marginBottom: "16px",
              fontSize: "18px",
              fontWeight: "600",
            }}
          >
            فیلترها
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "16px",
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "500",
                }}
              >
                جستجو
              </label>
              <input
                className="form-control"
                placeholder="جستجو بر اساس کد پارکینگ..."
                value={search}
                onChange={handleSearch}
                style={{
                  width: "100%",
                  height: "38px",
                  padding: "6px 12px",
                  border: "1px solid #dee2e6",
                  borderRadius: "6px",
                }}
              />
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "500",
                }}
              >
                وضعیت
              </label>
              <select
                value={statusFilter}
                onChange={handleStatusFilter}
                className="form-control"
                style={{
                  width: "100%",
                  height: "38px",
                  padding: "6px 12px",
                  border: "1px solid #dee2e6",
                  borderRadius: "6px",
                }}
              >
                <option value="">همه</option>
                <option value="1">فعال</option>
                <option value="0">غیرفعال</option>
              </select>
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "500",
                }}
              >
                تاریخ
              </label>
              <input
                type="date"
                value={dateFilter}
                onChange={handleDateFilter}
                className="form-control"
                style={{
                  width: "100%",
                  height: "38px",
                  padding: "6px 12px",
                  border: "1px solid #dee2e6",
                  borderRadius: "6px",
                }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "end" }}>
              <button
                onClick={() => fetchData(1)}
                className="btn btn-primary"
                disabled={loading}
                style={{ width: "100%", height: "38px" }}
              >
                <i
                  className={`bi bi-arrow-clockwise ${
                    loading ? "animate-spin" : ""
                  }`}
                ></i>
                بارگذاری مجدد
              </button>
            </div>
          </div>
        </div>

        <div
          style={{
            width: "100%",
            margin: "24px 0 100px 0",
            background: "#fff",
            borderRadius: 8,
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            padding: 24,
          }}
        >
          <div
            className="d-flex justify-content-between"
            style={{ marginBottom: 16 }}
          >
            <button
              className="btn btn-primary"
              style={{ borderRadius: 6, minWidth: 130 }}
            >
              <i className="bi bi-plus"></i> پارکینگ جدید
            </button>
            <div>
              <button
                className="btn btn-primary m-1"
                style={{ borderRadius: 6 }}
                title="اکسل"
                onClick={exportToExcel}
              >
                <i className="bi bi-file-earmark-excel"></i>
              </button>
              <button
                className="btn btn-primary m-1"
                style={{ borderRadius: 6 }}
                title="بارگذاری مجدد"
                onClick={() => fetchData(1)}
                disabled={loading}
              >
                <i
                  className={`bi bi-arrow-clockwise ${
                    loading ? "animate-spin" : ""
                  }`}
                ></i>
              </button>
            </div>
          </div>

          {/* Responsive Table Container */}
          <div className="table-responsive" style={{ width: "100%" }}>
            {loading ? (
              <div
                style={{ textAlign: "center", padding: 48, color: "#6c757d" }}
              >
                در حال بارگذاری...
              </div>
            ) : (
              <table
                className="table border border-1 border-dark-subtle mt-4 table-hover mb-0"
                style={{ width: "100%", minWidth: 0 }}
              >
                <thead>
                  <tr>
                    <th>#</th>
                    <th>کد پارکینگ</th>
                    <th>گنجایش کل</th>
                    <th>جای خالی</th>
                    <th>حالت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {console.log("Parkings data:", pagedParkings)}
                  {console.log("First parking item:", pagedParkings[0])}
                  {!Array.isArray(pagedParkings) ||
                  pagedParkings.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        style={{ textAlign: "center", padding: "20px" }}
                      >
                        {loading
                          ? "در حال بارگذاری..."
                          : "هیچ داده‌ای موجود نیست."}
                      </td>
                    </tr>
                  ) : (
                    pagedParkings.map((parking, idx) => {
                      console.log("Parking item:", parking);
                      return (
                        <tr key={parking.id}>
                          <td>{startIndex + idx + 1}</td>
                          <td>{parking.code || "-"}</td>
                          <td>{parking.total_car || "-"}</td>
                          <td>{parking.available_car || "-"}</td>
                          <td>
                            <span
                              className={`badge ${
                                parking.status === 1 ||
                                parking.status === "active" ||
                                parking.status === true
                                  ? "bg-success"
                                  : "bg-warning"
                              }`}
                              style={{
                                fontSize: 15,
                                fontWeight: 700,
                                borderRadius: 6,
                              }}
                            >
                              {parking.status === 1 ||
                              parking.status === "active" ||
                              parking.status === true
                                ? "فعال"
                                : "غیرفعال"}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn btn-outline-primary"
                              style={{ borderRadius: 6 }}
                              title="ویرایش"
                              disabled
                            >
                              <i className="bi bi-pencil-square"></i>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Dynamic Pagination */}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            totalRecords={totalRecords}
            pageSize={pageSize}
          />
          {console.log("Pagination Debug:", {
            page,
            totalPages,
            totalRecords,
            pageSize,
          })}
        </div>
      </div>
    </div>
  );
};

export default ParkingManagement;
