import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import apiService from "../../services/apiService";
import { useCarTypes } from "../../hooks/useCarTypes";
import { useFees } from "../../hooks/useFees";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Input } from "../../components/ui/input";
import {
  Car,
  Plus,
  Search,
  Filter,
  Download,
  RefreshCw,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Settings,
  DollarSign,
} from "lucide-react";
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

const CarTypeManagement = () => {
  const { user, hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState("carTypes");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [notif, setNotif] = useState(null);

  // Use apiService directly for better pagination control
  const {
    saveCarType,
    deleteCarType,
    changeCarTypeStatus,
    loading: carTypesLoading,
    error: carTypesError,
  } = useCarTypes();

  const {
    saveCarTypeFee,
    deleteCarTypeFee,
    changeCarTypeFeeStatus,
    loading: feesLoading,
    error: feesError,
  } = useFees();

  // Data states - store all data for client-side search
  const [allCarTypes, setAllCarTypes] = useState([]);
  const [allFees, setAllFees] = useState([]);
  const [filteredCarTypes, setFilteredCarTypes] = useState([]);
  const [filteredFees, setFilteredFees] = useState([]);

  // Form states
  const [carTypeForm, setCarTypeForm] = useState({
    id: null,
    type: "",
    count: "",
    remark: "",
    status: true,
  });
  const [feeForm, setFeeForm] = useState({
    id: null,
    car_type_id: "",
    parking_type_id: "",
    amount: "",
    status: true,
  });
  const [editingCarType, setEditingCarType] = useState(null);
  const [editingFee, setEditingFee] = useState(null);
  const [showCarTypeModal, setShowCarTypeModal] = useState(false);
  const [showFeeModal, setShowFeeModal] = useState(false);

  // Filter states
  const [carTypeFilter, setCarTypeFilter] = useState("");
  const [feeFilter, setFeeFilter] = useState("");

  // Pagination state for car types
  const [carTypePage, setCarTypePage] = useState(1);
  const [carTypeTotalPages, setCarTypeTotalPages] = useState(1);
  const [carTypeTotalRecords, setCarTypeTotalRecords] = useState(0);
  const [carTypePageSize] = useState(25);

  // Pagination state for fees
  const [feePage, setFeePage] = useState(1);
  const [feeTotalPages, setFeeTotalPages] = useState(1);
  const [feeTotalRecords, setFeeTotalRecords] = useState(0);
  const [feePageSize] = useState(25);

  // Client-side search for car types
  useEffect(() => {
    if (carTypeFilter.trim() === "") {
      setFilteredCarTypes(allCarTypes);
    } else {
      const searchLower = carTypeFilter.toLowerCase();
      const filtered = allCarTypes.filter((carType) => {
        return (
          (carType.type || "").toLowerCase().includes(searchLower) ||
          (carType.count || "").toString().includes(searchLower) ||
          (carType.remark || "").toLowerCase().includes(searchLower) ||
          (carType.status || "").toString().includes(searchLower)
        );
      });
      setFilteredCarTypes(filtered);
    }
    setCarTypePage(1); // Reset to first page when searching
  }, [carTypeFilter, allCarTypes]);

  // Client-side search for fees
  useEffect(() => {
    if (feeFilter.trim() === "") {
      setFilteredFees(allFees);
    } else {
      const searchLower = feeFilter.toLowerCase();
      const filtered = allFees.filter((fee) => {
        return (
          (fee.car_type || "").toLowerCase().includes(searchLower) ||
          (fee.parking_type || "").toLowerCase().includes(searchLower) ||
          (fee.amount || "").toString().includes(searchLower) ||
          (fee.status || "").toString().includes(searchLower)
        );
      });
      setFilteredFees(filtered);
    }
    setFeePage(1); // Reset to first page when searching
  }, [feeFilter, allFees]);

  // Pagination for car types - client-side
  const carTypeStartIndex = (carTypePage - 1) * carTypePageSize;
  const carTypeEndIndex = carTypeStartIndex + carTypePageSize;
  const pagedCarTypes = filteredCarTypes.slice(
    carTypeStartIndex,
    carTypeEndIndex
  );

  // Pagination for fees - client-side
  const feeStartIndex = (feePage - 1) * feePageSize;
  const feeEndIndex = feeStartIndex + feePageSize;
  const pagedFees = filteredFees.slice(feeStartIndex, feeEndIndex);

  // Update pagination when filtered data changes
  useEffect(() => {
    setCarTypeTotalRecords(filteredCarTypes.length);
    setCarTypeTotalPages(Math.ceil(filteredCarTypes.length / carTypePageSize));
  }, [filteredCarTypes, carTypePageSize]);

  useEffect(() => {
    setFeeTotalRecords(filteredFees.length);
    setFeeTotalPages(Math.ceil(filteredFees.length / feePageSize));
  }, [filteredFees, feePageSize]);

  useEffect(() => {
    loadData();
  }, []);

  /**
   * Load all data
   */
  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Load all car types for client-side search
      const carTypesResponse = await apiService.getAllCarTypes({
        pageNo: 1,
        perPage: 1000, // Get all data for client-side search
        search: "", // No server-side search
      });

      let carTypesData = [];

      if (Array.isArray(carTypesResponse)) {
        carTypesData = carTypesResponse;
      } else if (carTypesResponse && carTypesResponse.data) {
        carTypesData = carTypesResponse.data || [];
      } else if (carTypesResponse && carTypesResponse.success) {
        carTypesData = carTypesResponse.data || [];
      } else {
        carTypesData = carTypesResponse || [];
      }

      setAllCarTypes(carTypesData);
      setFilteredCarTypes(carTypesData);

      // Load all fees for client-side search
      const feesResponse = await apiService.getAllCarTypeFees({
        pageNo: 1,
        perPage: 1000, // Get all data for client-side search
        search: "", // No server-side search
      });

      let feesData = [];

      if (Array.isArray(feesResponse)) {
        feesData = feesResponse;
      } else if (feesResponse && feesResponse.data) {
        feesData = feesResponse.data || [];
      } else if (feesResponse && feesResponse.success) {
        feesData = feesResponse.data || [];
      } else {
        feesData = feesResponse || [];
      }

      setAllFees(feesData);
      setFilteredFees(feesData);
    } catch (err) {
      setError(err.message || "خطا در بارگذاری داده‌ها");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle car type page change
   */
  const handleCarTypePageChange = (newPage) => {
    setCarTypePage(newPage);
  };

  /**
   * Handle fee page change
   */
  const handleFeePageChange = (newPage) => {
    setFeePage(newPage);
  };

  /**
   * Handle car type form submission
   */
  const handleCarTypeSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await saveCarType({ ...carTypeForm, status: carTypeForm.status ? 1 : 0 });
      setSuccess(
        carTypeForm.id
          ? "نوع موتر با موفقیت به‌روزرسانی شد"
          : "نوع موتر با موفقیت ایجاد شد"
      );
      setCarTypeForm({
        id: null,
        type: "",
        count: "",
        remark: "",
        status: true,
      });
      setEditingCarType(null);
      setShowCarTypeModal(false);
      loadData(); // Refresh all data
      setNotif({ message: "عملیات با موفقیت انجام شد", type: "success" });
    } catch (err) {
      setError(err.message || "خطا در ذخیره نوع موتر");
      setNotif({
        message: err.message || "خطا در ذخیره نوع موتر",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle fee form submission
   */
  const handleFeeSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await saveCarTypeFee(feeForm);
      setSuccess(
        feeForm.id ? "نرخ با موفقیت به‌روزرسانی شد" : "نرخ با موفقیت ایجاد شد"
      );
      setFeeForm({
        id: null,
        car_type_id: "",
        parking_type_id: "",
        amount: "",
        status: true,
      });
      setEditingFee(null);
      setShowFeeModal(false);
      loadData(); // Refresh all data
      setNotif({ message: "عملیات با موفقیت انجام شد", type: "success" });
    } catch (err) {
      setError(err.message || "خطا در ذخیره نرخ");
      setNotif({ message: err.message || "خطا در ذخیره نرخ", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Delete car type
   */
  const handleDeleteCarType = async (carTypeId) => {
    if (
      !window.confirm("آیا مطمئن هستید که می‌خواهید این نوع موتر را حذف کنید؟")
    ) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await deleteCarType(carTypeId);
      setSuccess("نوع موتر با موفقیت حذف شد");
      loadData(); // Refresh all data
    } catch (err) {
      setError(err.message || "خطا در حذف نوع موتر");
      setNotif({
        message: err.message || "خطا در حذف نوع موتر",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Delete fee
   */
  const handleDeleteFee = async (feeId) => {
    if (!window.confirm("آیا مطمئن هستید که می‌خواهید این نرخ را حذف کنید؟")) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await deleteCarTypeFee(feeId);
      setSuccess("نرخ با موفقیت حذف شد");
      loadData(); // Refresh all data
    } catch (err) {
      setError(err.message || "خطا در حذف نرخ");
      setNotif({ message: err.message || "خطا در حذف نرخ", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Toggle car type status
   */
  const handleToggleCarTypeStatus = async (carTypeId, currentStatus) => {
    setIsLoading(true);
    setError(null);

    try {
      await changeCarTypeStatus(carTypeId, !currentStatus);
      setSuccess("وضعیت نوع موتر با موفقیت تغییر یافت");
      loadData(); // Refresh all data
    } catch (err) {
      setError(err.message || "خطا در تغییر وضعیت");
      setNotif({ message: err.message || "خطا در تغییر وضعیت", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Toggle fee status
   */
  const handleToggleFeeStatus = async (feeId, currentStatus) => {
    setIsLoading(true);
    setError(null);

    try {
      await changeCarTypeFeeStatus(feeId, !currentStatus);
      setSuccess("وضعیت نرخ با موفقیت تغییر یافت");
      loadData(); // Refresh all data
    } catch (err) {
      setError(err.message || "خطا در تغییر وضعیت");
      setNotif({ message: err.message || "خطا در تغییر وضعیت", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Edit car type
   */
  const handleEditCarType = (carType) => {
    setEditingCarType(carType);
    setCarTypeForm({
      id: carType.id,
      type: carType.type || "",
      count: carType.count || "", // Add count
      remark: carType.remark || "", // was description
      status:
        carType.status === 1 ||
        carType.status === "1" ||
        carType.status === true ||
        carType.status === "active",
    });
    setShowCarTypeModal(true);
  };

  /**
   * Edit fee
   */
  const handleEditFee = (fee) => {
    setEditingFee(fee);
    setFeeForm({
      id: fee.id,
      car_type_id: fee.car_type_id || "",
      parking_type_id: fee.parking_type_id || "",
      amount: fee.amount?.toString() || "",
      status: fee.status !== false,
    });
    setShowFeeModal(true);
  };

  /**
   * Format currency
   */
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("fa-IR", {
      style: "currency",
      currency: "AFN",
    }).format(amount);
  };

  /**
   * Get status badge
   */
  const getStatusBadge = (status) => {
    return status ? (
      <Badge variant="success" className="bg-green-100 text-green-800">
        <CheckCircle className="w-3 h-3 mr-1" />
        فعال
      </Badge>
    ) : (
      <Badge variant="destructive" className="bg-red-100 text-red-800">
        <XCircle className="w-3 h-3 mr-1" />
        غیرفعال
      </Badge>
    );
  };

  /**
   * Export car types to Excel
   */
  const exportCarTypesToExcel = () => {
    try {
      // Use filtered data for export
      const exportData = filteredCarTypes.map((carType, index) => ({
        شماره: index + 1,
        نوعیت: carType.type || "",
        تعداد: carType.count || "-",
        توضیحات: carType.remark || "-",
        حالت:
          carType.status === "1" ||
          carType.status === 1 ||
          carType.status === "active"
            ? "فعال"
            : "غیرفعال",
      }));

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = [
        { wch: 8 }, // شماره
        { wch: 20 }, // نوعیت
        { wch: 12 }, // تعداد
        { wch: 30 }, // توضیحات
        { wch: 12 }, // حالت
      ];
      worksheet["!cols"] = columnWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, "انواع موتر");

      // Generate filename with current date
      const now = new Date();
      const dateStr = now.toLocaleDateString("fa-IR").replace(/\//g, "-");
      const timeStr = now.toLocaleTimeString("fa-IR").replace(/:/g, "-");
      const filename = `انواع_موتر_${dateStr}_${timeStr}.xlsx`;

      // Save file
      XLSX.writeFile(workbook, filename);

      setNotif({
        message: "فایل اکسل انواع موتر با موفقیت دانلود شد",
        type: "success",
      });
    } catch (error) {
      console.error("Error exporting car types to Excel:", error);
      setNotif({
        message: "خطا در دانلود فایل اکسل انواع موتر",
        type: "error",
      });
    }
  };

  /**
   * Export fees to Excel
   */
  const exportFeesToExcel = () => {
    try {
      // Use filtered data for export
      const exportData = filteredFees.map((fee, index) => ({
        شماره: index + 1,
        "نوع موتر": fee.car_type || "",
        "نوع پارکینگ": fee.parking_type || "",
        مبلغ: formatCurrency(fee.amount),
        حالت: fee.status ? "فعال" : "غیرفعال",
      }));

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = [
        { wch: 8 }, // شماره
        { wch: 20 }, // نوع موتر
        { wch: 20 }, // نوع پارکینگ
        { wch: 15 }, // مبلغ
        { wch: 12 }, // حالت
      ];
      worksheet["!cols"] = columnWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, "نرخ‌ها");

      // Generate filename with current date
      const now = new Date();
      const dateStr = now.toLocaleDateString("fa-IR").replace(/\//g, "-");
      const timeStr = now.toLocaleTimeString("fa-IR").replace(/:/g, "-");
      const filename = `نرخ‌ها_${dateStr}_${timeStr}.xlsx`;

      // Save file
      XLSX.writeFile(workbook, filename);

      setNotif({
        message: "فایل اکسل نرخ‌ها با موفقیت دانلود شد",
        type: "success",
      });
    } catch (error) {
      console.error("Error exporting fees to Excel:", error);
      setNotif({ message: "خطا در دانلود فایل اکسل نرخ‌ها", type: "error" });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <>
      {notif && (
        <Notification
          message={notif.message}
          type={notif.type}
          onClose={() => setNotif(null)}
        />
      )}
      {/* حذف سرچ بار و هدر تکراری، فقط هدر جدید باقی بماند */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">مدیریت انواع موتر</h1>
          <div className="flex gap-2">
            <Button onClick={loadData} variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              بروزرسانی
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab("carTypes")}
            className={`px-4 py-2 font-medium ${
              activeTab === "carTypes"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            انواع موتر
          </button>
          <button
            onClick={() => setActiveTab("fees")}
            className={`px-4 py-2 font-medium ${
              activeTab === "fees"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            نرخ‌ها
          </button>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        {/* Car Types Tab */}
        {activeTab === "carTypes" && (
          <div
            style={{
              minHeight: "100vh",
              background: "#f4f6fa",
              padding: "32px 0",
            }}
          >
            <div style={{ width: "100%", margin: "0 auto", padding: "0 32px" }}>
              <div
                className="d-flex justify-content-between align-items-center"
                style={{
                  background: "#fff",
                  borderRadius: 8,
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                  padding: 24,
                  marginTop: 24,
                  marginBottom: 24,
                }}
              >
                {/* Search bar right */}
                <div style={{ position: "relative" }}>
                  <input
                    className="form-control"
                    id="search-car-type"
                    placeholder="جستجو کتگوری موتر"
                    value={carTypeFilter}
                    onChange={(e) => setCarTypeFilter(e.target.value)}
                    style={{
                      display: "block",
                      width: 220,
                      height: 38,
                      margin: 0,
                      padding: "6px 12px",
                      backgroundColor: "#fff",
                      color: "#212529",
                      fontFamily: "Calibri",
                      fontSize: 18,
                      lineHeight: "24px",
                      border: "1px solid #dee2e6",
                      borderRadius: 6,
                    }}
                    title="جستجو"
                    type="text"
                  />
                  {carTypeFilter && pagedCarTypes.length === 0 && (
                    <div className="tooltip-search">نتیجه‌ای یافت نشد</div>
                  )}
                  {carTypeFilter && pagedCarTypes.length > 0 && (
                    <div className="tooltip-search">
                      {filteredCarTypes.length} نتیجه یافت شد
                    </div>
                  )}
                </div>
                {/* Buttons left */}
                <div>
                  <button
                    className="btn btn-primary m-1"
                    title="اضافه نمودن کتکوری جدید موتر ها"
                    style={{
                      fontFamily: "Calibri",
                      fontSize: 18,
                      padding: "6px 12px",
                      borderRadius: 6,
                    }}
                    onClick={() => setShowCarTypeModal(true)}
                  >
                    <i className="bi bi-plus"></i> اضافه کردن
                  </button>
                  <button
                    className="btn btn-primary m-1"
                    title="اکسل"
                    style={{
                      fontFamily: "Calibri",
                      fontSize: 18,
                      padding: "6px 12px",
                      borderRadius: 6,
                    }}
                    onClick={exportCarTypesToExcel}
                  >
                    <i className="bi bi-file-earmark-excel"></i>
                  </button>
                  <button
                    className="btn btn-primary m-1"
                    title="بارگذاری مجدد"
                    style={{
                      fontFamily: "Calibri",
                      fontSize: 18,
                      padding: "6px 12px",
                      borderRadius: 6,
                    }}
                    onClick={loadData}
                  >
                    <i className="bi bi-arrow-clockwise"></i>
                  </button>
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
                <div style={{ overflow: "auto" }}>
                  {/* Table rendering */}
                  <table
                    className="table border border-1 border-dark-subtle mt-4 table-hover mb-0"
                    style={{ width: "100%", minWidth: 0 }}
                  >
                    <thead>
                      <tr
                        style={{ backgroundColor: "rgba(13, 110, 253, 0.6)" }}
                      >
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
                          نوعیت
                        </th>
                        <th
                          style={{
                            color: "#fff",
                            fontWeight: 700,
                            textAlign: "right",
                            border: "1px solid #fff",
                          }}
                        >
                          تعداد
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
                      {pagedCarTypes.length === 0 ? (
                        <tr>
                          <td
                            colSpan="6"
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
                        pagedCarTypes.map((item, idx) => (
                          <tr
                            key={item.id}
                            style={{
                              textAlign: "right",
                              fontFamily: "Calibri",
                              fontSize: 20,
                              lineHeight: "25px",
                            }}
                          >
                            <td>{carTypeStartIndex + idx + 1}</td>
                            <td>{item.type}</td>
                            <td>{item.count ?? "-"}</td>
                            <td>{item.remark ?? "-"}</td>
                            <td>
                              <span
                                style={{
                                  display: "inline-block",
                                  padding: "2px 12px",
                                  borderRadius: 12,
                                  background:
                                    item.status === "1" ||
                                    item.status === 1 ||
                                    item.status === "active"
                                      ? "#28a745"
                                      : "#ffc107",
                                  color: "#fff",
                                  fontWeight: 700,
                                }}
                              >
                                {item.status === "1" ||
                                item.status === 1 ||
                                item.status === "active"
                                  ? "فعال"
                                  : "غیرفعال"}
                              </span>
                            </td>
                            <td>
                              <button
                                className="btn btn-outline-primary btn-sm"
                                title="ویرایش"
                                onClick={() => handleEditCarType(item)}
                              >
                                ویرایش
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Dynamic Pagination */}
                <Pagination
                  currentPage={carTypePage}
                  totalPages={carTypeTotalPages}
                  onPageChange={handleCarTypePageChange}
                  totalRecords={carTypeTotalRecords}
                  pageSize={carTypePageSize}
                />
              </div>
            </div>
          </div>
        )}

        {/* Fees Tab */}
        {activeTab === "fees" && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">نرخ‌ها</h2>
              <div className="flex gap-2">
                <Button
                  onClick={exportFeesToExcel}
                  variant="outline"
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  اکسل
                </Button>
                <Button
                  onClick={() => setShowFeeModal(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  افزودن نرخ
                </Button>
              </div>
            </div>

            {/* Filter */}
            <Card>
              <CardContent className="p-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="جستجو در نرخ‌ها..."
                    value={feeFilter}
                    onChange={(e) => setFeeFilter(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Fees Table */}
            <Card>
              <CardHeader>
                <CardTitle>لیست نرخ‌ها</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right p-4">نوع موتر</th>
                        <th className="text-right p-4">نوع پارکینگ</th>
                        <th className="text-right p-4">مبلغ</th>
                        <th className="text-right p-4">وضعیت</th>
                        <th className="text-right p-4">عملیات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedFees.map((fee) => (
                        <tr key={fee.id} className="border-b hover:bg-gray-50">
                          <td className="p-4">{fee.car_type}</td>
                          <td className="p-4">{fee.parking_type}</td>
                          <td className="p-4 font-medium">
                            {formatCurrency(fee.amount)}
                          </td>
                          <td className="p-4">{getStatusBadge(fee.status)}</td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleToggleFeeStatus(fee.id, fee.status)
                                }
                              >
                                {fee.status ? (
                                  <XCircle className="w-4 h-4" />
                                ) : (
                                  <CheckCircle className="w-4 h-4" />
                                )}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditFee(fee)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDeleteFee(fee.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Dynamic Pagination for Fees */}
                <Pagination
                  currentPage={feePage}
                  totalPages={feeTotalPages}
                  onPageChange={handleFeePageChange}
                  totalRecords={feeTotalRecords}
                  pageSize={feePageSize}
                />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Car Type Modal */}
        {showCarTypeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">
                {carTypeForm.id ? "ویرایش نوع موتر" : "افزودن نوع موتر جدید"}
              </h3>
              <form onSubmit={handleCarTypeSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    نوع موتر
                  </label>
                  <Input
                    value={carTypeForm.type}
                    onChange={(e) =>
                      setCarTypeForm({ ...carTypeForm, type: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    تعداد
                  </label>
                  <Input
                    type="number"
                    value={carTypeForm.count}
                    onChange={(e) =>
                      setCarTypeForm({ ...carTypeForm, count: e.target.value })
                    }
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    توضیحات
                  </label>
                  <Input
                    value={carTypeForm.remark}
                    onChange={(e) =>
                      setCarTypeForm({
                        ...carTypeForm,
                        remark: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={carTypeForm.status}
                    onChange={(e) =>
                      setCarTypeForm({
                        ...carTypeForm,
                        status: e.target.checked,
                      })
                    }
                    className="ml-2"
                  />
                  <label className="text-sm">فعال</label>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1">
                    {carTypeForm.id ? "ویرایش" : "افزودن"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCarTypeModal(false)}
                    className="flex-1"
                  >
                    انصراف
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Fee Modal */}
        {showFeeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">
                {feeForm.id ? "ویرایش نرخ" : "افزودن نرخ جدید"}
              </h3>
              <form onSubmit={handleFeeSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    نوع موتر
                  </label>
                  <select
                    value={feeForm.car_type_id}
                    onChange={(e) =>
                      setFeeForm({ ...feeForm, car_type_id: e.target.value })
                    }
                    className="w-full border rounded-md px-3 py-2"
                    required
                  >
                    <option value="">انتخاب کنید</option>
                    {allCarTypes.map((carType) => (
                      <option key={carType.id} value={carType.id}>
                        {carType.type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    نوع پارکینگ
                  </label>
                  <select
                    value={feeForm.parking_type_id}
                    onChange={(e) =>
                      setFeeForm({
                        ...feeForm,
                        parking_type_id: e.target.value,
                      })
                    }
                    className="w-full border rounded-md px-3 py-2"
                    required
                  >
                    <option value="">انتخاب کنید</option>
                    <option value="1">پارکینگ نوع 1</option>
                    <option value="2">پارکینگ نوع 2</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">مبلغ</label>
                  <Input
                    type="number"
                    value={feeForm.amount}
                    onChange={(e) =>
                      setFeeForm({ ...feeForm, amount: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={feeForm.status}
                    onChange={(e) =>
                      setFeeForm({ ...feeForm, status: e.target.checked })
                    }
                    className="ml-2"
                  />
                  <label className="text-sm">فعال</label>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1">
                    {feeForm.id ? "ویرایش" : "افزودن"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowFeeModal(false)}
                    className="flex-1"
                  >
                    انصراف
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default CarTypeManagement;
