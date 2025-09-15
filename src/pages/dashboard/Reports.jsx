import React, { useState, useEffect } from "react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Download,
  Calendar,
  TrendingUp,
  Car,
  DollarSign,
  Users,
  Clock,
  RefreshCw,
  FileText,
  BarChart3,
  Settings,
} from "lucide-react";
import "../../styles/reports.css";
import reportsService from "../../services/reportsService";
import apiService from "../../services/apiService";
import { useReports } from "../../hooks/useReports";
import Pagination from "../../components/ui/Pagination";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

const Reports = ({
  activeReport: externalActiveReport,
  setActiveReport: setExternalActiveReport,
}) => {
  // Use the reports hook
  const {
    getParkingReports,
    loading: reportsLoading,
    error: reportsError,
  } = useReports();
  const [reports, setReports] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [carTypeStats, setCarTypeStats] = useState([]);
  const [hourlyStats, setHourlyStats] = useState([]);
  const [loading, setLoading] = useState(false);

  const [dataLoaded, setDataLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState("daily");
  const [activeReport, setActiveReport] = useState(
    externalActiveReport || "employee-performance"
  );
  const [dateRange, setDateRange] = useState("week");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  // Parking status data state
  const [parkingStatusDescribed, setParkingStatusDescribed] = useState({
    total_cars_in_parking: 0,
    total_cars_entered: 0,
    total_cars_exited: 0,
    total_cars_rejected: 0,
  });
  const [parkingStatusUndescribed, setParkingStatusUndescribed] = useState({
    total_cars_in_parking: 0,
    total_cars_entered: 0,
    total_cars_exited: 0,
    total_cars_rejected: 0,
  });

  // Car types data state
  const [carTypesDescribed, setCarTypesDescribed] = useState([]);
  const [carTypesUndescribed, setCarTypesUndescribed] = useState([]);

  // Employee performance data state
  const [employeeWorkInShift, setEmployeeWorkInShift] = useState([]);
  const [employeeWorkOutShift, setEmployeeWorkOutShift] = useState([]);

  // Daily revenue data state
  const [dailyRevenueData, setDailyRevenueData] = useState([]);

  // Current parking status data
  const [currentParkingStatus, setCurrentParkingStatus] = useState([]);

  // All car details data
  const [allCarDetails, setAllCarDetails] = useState([]);

  // User records data
  const [userRecords, setUserRecords] = useState([]);

  // User logs data
  const [userLogs, setUserLogs] = useState([]);

  // Record analysis data
  const [recordAnalysis, setRecordAnalysis] = useState([]);

  // Detailed reports data
  const [detailedReports, setDetailedReports] = useState([]);

  // Second menu data (Reports and Audit Trails)
  const [generalReportsData, setGeneralReportsData] = useState([]);
  const [inspectionReportsData, setInspectionReportsData] = useState([]);
  const [selectedTable, setSelectedTable] = useState("App\\Models\\CarType");
  const [selectedUser, setSelectedUser] = useState("");
  const [inspectionStartDate, setInspectionStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [inspectionEndDate, setInspectionEndDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [inspectionDataSource, setInspectionDataSource] = useState("fresh"); // "fresh" or "cache"

  // Dynamic filter data
  const [availableTables, setAvailableTables] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loadingFilters, setLoadingFilters] = useState(false);

  // Pagination state for inspection reports
  const [inspectionCurrentPage, setInspectionCurrentPage] = useState(1);
  const [inspectionPageSize, setInspectionPageSize] = useState(10);
  const [inspectionTotalRecords, setInspectionTotalRecords] = useState(0);
  const [inspectionTotalPages, setInspectionTotalPages] = useState(0);
  const [inspectionAllData, setInspectionAllData] = useState([]); // Store all data for client-side pagination

  // Report type state
  const [selectedReportType, setSelectedReportType] = useState("1");

  // Pagination state for all car details
  const [allCarDetailsCurrentPage, setAllCarDetailsCurrentPage] = useState(1);
  const [allCarDetailsPageSize, setAllCarDetailsPageSize] = useState(25);
  const [allCarDetailsTotalRecords, setAllCarDetailsTotalRecords] = useState(0);
  const [allCarDetailsTotalPages, setAllCarDetailsTotalPages] = useState(0);

  // Network status state
  const [networkStatus, setNetworkStatus] = useState("connected"); // "connected", "disconnected", "retrying"

  // Retry utility function for network issues
  const retryApiCall = async (apiCall, maxRetries = 3, delay = 1000) => {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        setNetworkStatus("connected");
        return await apiCall();
      } catch (error) {
        console.log(`API call attempt ${attempt} failed:`, error.message);

        if (attempt === 1) {
          setNetworkStatus("retrying");
        }

        if (attempt === maxRetries) {
          setNetworkStatus("disconnected");
          throw error; // Re-throw on final attempt
        }

        // Wait before retrying
        await new Promise((resolve) => setTimeout(resolve, delay * attempt));
      }
    }
  };

  // Date validation functions
  const validateDateRange = (start, end) => {
    if (!start || !end) return false;
    const startDate = new Date(start);
    const endDate = new Date(end);
    return startDate <= endDate;
  };

  const handleStartDateChange = (e) => {
    const newStartDate = e.target.value;
    setStartDate(newStartDate);

    // If end date is before start date, update end date
    if (endDate && newStartDate && new Date(newStartDate) > new Date(endDate)) {
      setEndDate(newStartDate);
    }
  };

  const handleEndDateChange = (e) => {
    const newEndDate = e.target.value;
    setEndDate(newEndDate);
  };

  const handleInspectionStartDateChange = (e) => {
    const newStartDate = e.target.value;
    setInspectionStartDate(newStartDate);

    // If end date is before start date, update end date
    if (
      inspectionEndDate &&
      newStartDate &&
      new Date(newStartDate) > new Date(inspectionEndDate)
    ) {
      setInspectionEndDate(newStartDate);
    }
  };

  const handleInspectionEndDateChange = (e) => {
    const newEndDate = e.target.value;
    setInspectionEndDate(newEndDate);
  };

  const handleReportTypeChange = (e) => {
    setSelectedReportType(e.target.value);
    // Automatically load data when report type changes
    if (activeReport === "all-car-details") {
      loadAllCarDetails();
    }
  };

  const handleAllCarDetailsPageChange = (newPage) => {
    setAllCarDetailsCurrentPage(newPage);
    // Load data for the new page directly without triggering useEffect
    if (activeReport === "all-car-details") {
      // Call loadAllCarDetails directly without triggering the filter-based useEffect
      loadAllCarDetailsForPage(newPage);
    }
  };

  const loadAllCarDetailsForPage = async (page) => {
    try {
      console.log("Loading all car details for page:", page);
      setLoading(true);

      // Use server-side pagination with retry logic
      const carDetailsResponse = await retryApiCall(() =>
        apiService.getAllCarDetails({
          start_date: startDate || new Date().toISOString().split("T")[0],
          end_date: endDate || new Date().toISOString().split("T")[0],
          report_type: selectedReportType,
          page: page,
          per_page: allCarDetailsPageSize,
        })
      );

      console.log("report/get-all-car-details response:", carDetailsResponse);

      if (carDetailsResponse?.success && carDetailsResponse?.data) {
        setAllCarDetails(carDetailsResponse.data);

        // Update pagination info from response
        if (carDetailsResponse.pagination) {
          setAllCarDetailsTotalRecords(carDetailsResponse.pagination.total);
          setAllCarDetailsTotalPages(carDetailsResponse.pagination.last_page);
          setAllCarDetailsCurrentPage(
            carDetailsResponse.pagination.current_page
          );
        }
      } else {
        // Fallback to old method if new API doesn't work
        console.log("Falling back to old method...");
        const sessionsData = await getParkingReports();
        setAllCarDetails(sessionsData);
      }

      console.log("All car details loaded for page:", page);
    } catch (error) {
      console.error("Error loading all car details for page:", error);
      // Fallback to old method on error
      try {
        const sessionsData = await getParkingReports();
        setAllCarDetails(sessionsData);
      } catch (fallbackError) {
        console.error("Fallback method also failed:", fallbackError);
      }
    } finally {
      setLoading(false);
    }
  };

  // Reset dates to today
  const resetDatesToToday = () => {
    const today = new Date().toISOString().split("T")[0];
    setStartDate(today);
    setEndDate(today);
    setInspectionStartDate(today);
    setInspectionEndDate(today);
  };

  // Clear date range to use default (today's date)
  const clearDateRange = () => {
    setStartDate("");
    setEndDate("");
    console.log("Date range cleared - will use today's date by default");
  };

  // Validate and format date for display
  const formatDateForDisplay = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toISOString().split("T")[0];
    } catch (error) {
      console.error("Error formatting date:", error);
      return dateString;
    }
  };

  useEffect(() => {
    loadReports();
  }, [dateRange, activeReport]);

  // Load initial data when component mounts
  useEffect(() => {
    console.log("Reports component mounted, loading initial data...");
    // Only load data if we haven't loaded it before
    if (!dataLoaded) {
      loadAllInitialData();
    }
  }, []); // Run only once on mount

  // Load inspection reports when activeReport changes to inspection
  useEffect(() => {
    if (activeReport === "inspection") {
      loadInspectionReports();
    }
  }, [activeReport]);

  // Auto-reload inspection reports when filters change
  useEffect(() => {
    if (activeReport === "inspection") {
      // Reset pagination when filters change
      setInspectionCurrentPage(1);

      // Add a small delay to avoid too many API calls
      const timeoutId = setTimeout(() => {
        loadInspectionReports();
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [inspectionStartDate, inspectionEndDate, selectedTable, selectedUser]);

  // Auto-reload general reports when date filters change
  useEffect(() => {
    if (activeReport === "revenue") {
      console.log("Date filters changed, reloading general reports:", {
        startDate,
        endDate,
      });
      // Add a small delay to avoid too many API calls
      const timeoutId = setTimeout(() => {
        loadGeneralReports();
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [startDate, endDate]);

  // Load dynamic filters when inspection report is selected
  useEffect(() => {
    if (activeReport === "inspection") {
      loadAvailableTables();
      loadAvailableUsers();
    }
  }, [activeReport]);

  // Load dynamic filters when revenue report is selected
  useEffect(() => {
    if (activeReport === "revenue" || activeReport === "daily-revenue") {
      loadAvailableUsers();
    }
  }, [activeReport]);

  // Debug: Monitor availableUsers state
  useEffect(() => {
    console.log(
      "Available users state changed:",
      availableUsers.length,
      "users"
    );
    if (availableUsers.length > 0) {
      console.log("First user:", availableUsers[0]);
      console.log("Last user:", availableUsers[availableUsers.length - 1]);
    }
  }, [availableUsers]);

  // Auto-reload all car details when date filters change
  useEffect(() => {
    if (activeReport === "all-car-details") {
      // Reset pagination when filters change
      setAllCarDetailsCurrentPage(1);

      // Add a small delay to avoid too many API calls
      const timeoutId = setTimeout(() => {
        loadAllCarDetails();
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [startDate, endDate, selectedReportType]);

  // Auto-reload revenue reports when filters change
  useEffect(() => {
    if (activeReport === "revenue" || activeReport === "daily-revenue") {
      // Add a small delay to avoid too many API calls
      const timeoutId = setTimeout(() => {
        loadDailyRevenueData();
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [selectedUser, startDate, endDate]);

  // Test API connection

  // Load all initial data
  const loadAllInitialData = async () => {
    try {
      console.log("Loading all initial data...");
      setLoading(true);

      // Load available users for dropdowns
      await loadAvailableUsers();
      console.log("Initial data load - available users loaded");

      // Load parking status data
      await loadParkingStatusData();

      // Load car types data
      await loadCarTypesData();

      // Load employee performance data
      await loadEmployeePerformanceData();

      // Load other data based on active report
      if (activeReport === "parking-status") {
        // Parking status data is already loaded above
        console.log("Parking status data loaded by default");
      } else if (activeReport === "daily-revenue") {
        await loadDailyRevenueData();
      } else if (activeReport === "current-parking") {
        await loadCurrentParkingStatus();
      } else if (activeReport === "all-car-details") {
        await loadAllCarDetails();
      } else if (activeReport === "user-records") {
        await loadUserRecords();
      } else if (activeReport === "user-logs") {
        await loadUserLogs();
      } else if (activeReport === "record-analysis") {
        await loadRecordAnalysis();
      } else if (activeReport === "detailed-reports") {
        await loadDetailedReports();
      } else if (activeReport === "inspection") {
        await loadInspectionReports();
      }

      console.log("All initial data loaded successfully");
      setDataLoaded(true);
    } catch (error) {
      console.error("Error loading initial data:", error);
      // Don't show alert for initial load errors, just log them
    } finally {
      setLoading(false);
    }
  };

  // Refresh data function (for manual refresh)
  const refreshData = async () => {
    try {
      console.log("Refreshing data...");
      setLoading(true);

      // Load parking status data
      await loadParkingStatusData();

      // Load car types data
      await loadCarTypesData();

      // Load employee performance data
      await loadEmployeePerformanceData();

      // Load other data based on active report
      if (activeReport === "parking-status") {
        // Parking status data is already loaded above
        console.log("Parking status data refreshed");
      } else if (activeReport === "daily-revenue") {
        await loadDailyRevenueData();
      } else if (activeReport === "current-parking") {
        await loadCurrentParkingStatus();
      } else if (activeReport === "all-car-details") {
        await loadAllCarDetails();
      } else if (activeReport === "user-records") {
        await loadUserRecords();
      } else if (activeReport === "user-logs") {
        await loadUserLogs();
      } else if (activeReport === "record-analysis") {
        await loadRecordAnalysis();
      } else if (activeReport === "detailed-reports") {
        await loadDetailedReports();
      } else if (activeReport === "inspection") {
        await loadInspectionReports();
      }

      console.log("Data refreshed successfully");
    } catch (error) {
      console.error("Error refreshing data:", error);
      alert("خطا در بارگذاری مجدد اطلاعات: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadReports = async () => {
    try {
      setLoading(true);

      // Set default date range if not provided
      const defaultStartDate =
        startDate || new Date().toISOString().split("T")[0];
      const defaultEndDate = endDate || new Date().toISOString().split("T")[0];

      const [reportsData, revenueData, carStats, hourlyData] =
        await Promise.all([
          reportsService.getAllCarDetails({
            start_date: defaultStartDate,
            end_date: defaultEndDate,
          }),
          reportsService.getDetailedReports({
            start_date: defaultStartDate,
            end_date: defaultEndDate,
          }),
          reportsService.getParkingStatusByCarTypeTrue(),
          Promise.resolve([]), // Hourly stats not implemented yet
        ]);

      setReports(reportsData);
      setRevenueData(revenueData);
      setCarTypeStats(carStats);
      setHourlyStats(hourlyData);
    } catch (error) {
      console.error("Error loading reports:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load parking status data
  const loadParkingStatusData = async () => {
    try {
      console.log("Loading parking status data...");

      // Set default date range if not provided
      const defaultStartDate =
        startDate || new Date().toISOString().split("T")[0];
      const defaultEndDate = endDate || new Date().toISOString().split("T")[0];

      // Load described cars data
      const describedData = await reportsService.getParkingStatusDescribedCars({
        start_date: defaultStartDate,
        end_date: defaultEndDate,
      });
      console.log("Described cars data loaded:", describedData);

      // Transform the data to match the expected format
      if (describedData && describedData.success) {
        // Use status breakdown if available, otherwise calculate from car type data
        if (describedData.status_breakdown) {
          setParkingStatusDescribed(describedData.status_breakdown);
        } else if (Array.isArray(describedData.data)) {
          const totalCount = describedData.data.reduce(
            (sum, item) => sum + (item.count || 0),
            0
          );
          setParkingStatusDescribed({
            total_cars_in_parking: totalCount,
            total_cars_entered: totalCount,
            total_cars_exited: 0,
            total_cars_rejected: 0,
          });
        } else {
          setParkingStatusDescribed(describedData);
        }

        // Store car type details for detailed view
        setCarTypesDescribed(describedData.data || []);
      } else {
        setParkingStatusDescribed({
          total_cars_in_parking: 0,
          total_cars_entered: 0,
          total_cars_exited: 0,
          total_cars_rejected: 0,
        });
        setCarTypesDescribed([]);
      }

      // Load undescribed cars data
      const undescribedData =
        await reportsService.getParkingStatusUndescribedCars({
          start_date: defaultStartDate,
          end_date: defaultEndDate,
        });
      console.log("Undescribed cars data loaded:", undescribedData);

      // Transform the data to match the expected format
      if (undescribedData && undescribedData.success) {
        // Use status breakdown if available, otherwise calculate from car type data
        if (undescribedData.status_breakdown) {
          setParkingStatusUndescribed(undescribedData.status_breakdown);
        } else if (Array.isArray(undescribedData.data)) {
          const totalCount = undescribedData.data.reduce(
            (sum, item) => sum + (item.count || 0),
            0
          );
          setParkingStatusUndescribed({
            total_cars_in_parking: totalCount,
            total_cars_entered: totalCount,
            total_cars_exited: 0,
            total_cars_rejected: 0,
          });
        } else {
          setParkingStatusUndescribed(undescribedData);
        }

        // Store car type details for detailed view
        setCarTypesUndescribed(undescribedData.data || []);
      } else {
        setParkingStatusUndescribed({
          total_cars_in_parking: 0,
          total_cars_entered: 0,
          total_cars_exited: 0,
          total_cars_rejected: 0,
        });
        setCarTypesUndescribed([]);
      }

      console.log("Parking status data loaded successfully");
    } catch (error) {
      console.error("Error loading parking status data:", error);
      // Don't show alert for initial load errors, just log them
    }
  };

  const loadCarTypesData = async () => {
    try {
      console.log("Loading car types data...");

      // Set default date range if not provided
      const defaultStartDate =
        startDate || new Date().toISOString().split("T")[0];
      const defaultEndDate = endDate || new Date().toISOString().split("T")[0];

      // Load described car types data
      const describedData = await reportsService.getParkingStatusByCarTypeTrue({
        start_date: defaultStartDate,
        end_date: defaultEndDate,
      });
      console.log("Described car types data loaded:", describedData);

      // Handle different data structures
      let describedCarTypes = [];
      if (describedData && describedData.data) {
        if (Array.isArray(describedData.data)) {
          describedCarTypes = describedData.data;
        } else if (
          describedData.data.record &&
          Array.isArray(describedData.data.record)
        ) {
          describedCarTypes = describedData.data.record;
        } else if (Array.isArray(describedData.data)) {
          describedCarTypes = describedData.data;
        }
      }
      setCarTypesDescribed(describedCarTypes);

      // Load undescribed car types data
      const undescribedData =
        await reportsService.getParkingStatusByCarTypeFalse({
          start_date: defaultStartDate,
          end_date: defaultEndDate,
        });
      console.log("Undescribed car types data loaded:", undescribedData);

      // Handle different data structures
      let undescribedCarTypes = [];
      if (undescribedData && undescribedData.data) {
        if (Array.isArray(undescribedData.data)) {
          undescribedCarTypes = undescribedData.data;
        } else if (
          undescribedData.data.record &&
          Array.isArray(undescribedData.data.record)
        ) {
          undescribedCarTypes = undescribedData.data.record;
        } else if (Array.isArray(undescribedData.data)) {
          undescribedCarTypes = undescribedData.data;
        }
      }
      setCarTypesUndescribed(undescribedCarTypes);

      console.log("Car types data loaded successfully");
      console.log("Final described car types:", describedCarTypes);
      console.log("Final undescribed car types:", undescribedCarTypes);
    } catch (error) {
      console.error("Error loading car types data:", error);
      setCarTypesDescribed([]);
      setCarTypesUndescribed([]);
    }
  };

  const loadEmployeePerformanceData = async () => {
    try {
      console.log("Loading employee performance data...");
      setLoading(true);

      // Validate date range
      if (!startDate || !endDate) {
        alert("لطفاً بازه زمانی را انتخاب کنید");
        setLoading(false);
        return;
      }

      if (new Date(startDate) > new Date(endDate)) {
        alert("تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد");
        setLoading(false);
        return;
      }

      console.log("Date range:", startDate, "to", endDate);

      // Load work in shift data
      const workInData = await reportsService.getUserStatusWorkInShift({
        start_date: startDate,
        end_date: endDate,
      });
      console.log("Work in shift data loaded:", workInData);

      // Transform the data to match the expected format
      if (workInData && workInData.data) {
        if (Array.isArray(workInData.data)) {
          // Transform array data to expected format
          const transformedData = workInData.data.map((item, index) => ({
            name: item.name || item.email || `کارمند ${index + 1}`,
            status: item.status || "در شیفت",
            count: item.count || 1,
            hours: item.hours || 0,
          }));
          setEmployeeWorkInShift(transformedData);
        } else if (
          workInData.data.record &&
          Array.isArray(workInData.data.record)
        ) {
          // Handle nested record structure
          const transformedData = workInData.data.record.map((item, index) => ({
            name: item.name || item.email || `کارمند ${index + 1}`,
            status: item.status || "در شیفت",
            count: item.count || 1,
            hours: item.hours || 0,
          }));
          setEmployeeWorkInShift(transformedData);
        } else {
          setEmployeeWorkInShift(workInData.data || []);
        }
      } else {
        setEmployeeWorkInShift([]);
      }

      // Load work out shift data
      const workOutData = await reportsService.getUserStatusWorkOutShift({
        start_date: startDate,
        end_date: endDate,
      });
      console.log("Work out shift data loaded:", workOutData);

      // Transform the data to match the expected format
      if (workOutData && workOutData.data) {
        if (Array.isArray(workOutData.data)) {
          // Transform array data to expected format
          const transformedData = workOutData.data.map((item, index) => ({
            name: item.name || item.email || `کارمند ${index + 1}`,
            status: item.status || "خارج از شیفت",
            count: item.count || 1,
            hours: item.hours || 0,
          }));
          setEmployeeWorkOutShift(transformedData);
        } else if (
          workOutData.data.record &&
          Array.isArray(workOutData.data.record)
        ) {
          // Handle nested record structure
          const transformedData = workOutData.data.record.map(
            (item, index) => ({
              name: item.name || item.email || `کارمند ${index + 1}`,
              status: item.status || "خارج از شیفت",
              count: item.count || 1,
              hours: item.hours || 0,
            })
          );
          setEmployeeWorkOutShift(transformedData);
        } else {
          setEmployeeWorkOutShift(workOutData.data || []);
        }
      } else {
        setEmployeeWorkOutShift([]);
      }

      console.log("Employee performance data loaded successfully");
    } catch (error) {
      console.error("Error loading employee performance data:", error);
      alert("خطا در بارگذاری داده‌های کارمندان: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadDailyRevenueData = async () => {
    try {
      console.log("Loading daily revenue data...");
      console.log(
        "Current date state - startDate:",
        startDate,
        "endDate:",
        endDate
      );
      setLoading(true);

      // Determine the date range to use
      let startDateToUse, endDateToUse;

      if (startDate && endDate) {
        // If both dates are selected, use the selected range
        startDateToUse = startDate;
        endDateToUse = endDate;
        console.log(
          "✅ Using selected date range:",
          startDateToUse,
          "to",
          endDateToUse
        );
      } else {
        // If no dates are selected, use today's date only (default behavior)
        const today = new Date().toISOString().split("T")[0];
        startDateToUse = today;
        endDateToUse = today;
        console.log("📅 Using default today's date:", startDateToUse);
      }

      console.log("📊 Making API call with params:", {
        start_date: startDateToUse,
        end_date: endDateToUse,
        user_id: selectedUser || "",
      });

      const revenueData = await reportsService.getDailyIncomeByUser({
        start_date: startDateToUse,
        end_date: endDateToUse,
        user_id: selectedUser || "", // Add user filter
      });

      console.log("📈 Daily revenue data loaded:", revenueData);
      console.log("📊 Revenue data count:", revenueData?.data?.length || 0);
      setDailyRevenueData(revenueData?.data || []);
    } catch (error) {
      console.error("❌ Error loading daily revenue data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCurrentParkingStatus = async () => {
    try {
      console.log("Loading current parking status...");
      setLoading(true);

      // Set default date range if not provided
      const defaultStartDate =
        startDate || new Date().toISOString().split("T")[0];
      const defaultEndDate = endDate || new Date().toISOString().split("T")[0];

      // Use the same endpoint as getAllCarDetails to get individual car records
      const parkingData = await retryApiCall(() =>
        reportsService.getAllCarDetails({
          start_date: defaultStartDate,
          end_date: defaultEndDate,
          report_type: "1", // Current parking status
          page: 1,
          per_page: 100, // Get more records for current status
        })
      );

      console.log("Current parking status loaded:", parkingData);

      // Transform the data to match the expected format
      if (parkingData?.data && Array.isArray(parkingData.data)) {
        const transformedData = parkingData.data.map((item) => ({
          code: item.code || item.id,
          plate_number: item.plate_number || "-",
          carType: item.car_type || "نامشخص",
          parkingType: item.parking_type || "نامشخص",
          status: item.status || "1",
          entryTime: item.created_at,
          exitTime: item.updated_at,
          fee: item.fee || 0,
          inUserName: item.created_by || "نامشخص",
          outUserName: item.updated_by || null,
        }));
        setCurrentParkingStatus(transformedData);
      } else {
        setCurrentParkingStatus([]);
      }
    } catch (error) {
      console.error(
        "Error loading current parking status after retries:",
        error
      );
      // Set empty data on complete failure
      setCurrentParkingStatus([]);
    } finally {
      setLoading(false);
    }
  };

  const loadAllCarDetails = async () => {
    try {
      console.log("Loading all car details...");
      setLoading(true);

      // Use server-side pagination with retry logic
      const carDetailsResponse = await retryApiCall(() =>
        apiService.getAllCarDetails({
          start_date: startDate || new Date().toISOString().split("T")[0],
          end_date: endDate || new Date().toISOString().split("T")[0],
          report_type: selectedReportType,
          page: allCarDetailsCurrentPage,
          per_page: allCarDetailsPageSize,
        })
      );

      console.log("report/get-all-car-details response:", carDetailsResponse);

      if (carDetailsResponse?.success && carDetailsResponse?.data) {
        setAllCarDetails(carDetailsResponse.data);

        // Update pagination info from response
        if (carDetailsResponse.pagination) {
          setAllCarDetailsTotalRecords(carDetailsResponse.pagination.total);
          setAllCarDetailsTotalPages(carDetailsResponse.pagination.last_page);
          setAllCarDetailsCurrentPage(
            carDetailsResponse.pagination.current_page
          );
        }
      } else {
        // Fallback to old method if new API doesn't work
        console.log("Falling back to old method...");
        const sessionsData = await getParkingReports();
        setAllCarDetails(sessionsData);
      }

      console.log("All car details loaded:", carDetailsResponse?.data || []);
    } catch (error) {
      console.error("Error loading all car details:", error);
      // Fallback to old method on error
      try {
        const sessionsData = await getParkingReports();
        setAllCarDetails(sessionsData);
      } catch (fallbackError) {
        console.error("Fallback method also failed:", fallbackError);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadUserRecords = async () => {
    try {
      console.log("Loading user records...");
      setLoading(true);

      // Set default date range if not provided
      const defaultStartDate =
        startDate || new Date().toISOString().split("T")[0];
      const defaultEndDate = endDate || new Date().toISOString().split("T")[0];

      const records = await reportsService.getUserRecords({
        start_date: defaultStartDate,
        end_date: defaultEndDate,
      });

      console.log("User records loaded:", records);
      setUserRecords(records?.data || []);
    } catch (error) {
      console.error("Error loading user records:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserLogs = async () => {
    try {
      console.log("Loading user logs...");
      setLoading(true);

      // Set default date range if not provided
      const defaultStartDate =
        startDate || new Date().toISOString().split("T")[0];
      const defaultEndDate = endDate || new Date().toISOString().split("T")[0];

      const logs = await reportsService.getUserLogs({
        start_date: defaultStartDate,
        end_date: defaultEndDate,
      });

      console.log("User logs loaded:", logs);
      setUserLogs(logs?.data || []);
    } catch (error) {
      console.error("Error loading user logs:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadRecordAnalysis = async () => {
    try {
      console.log("Loading record analysis...");
      setLoading(true);

      // Set default date range if not provided
      const defaultStartDate =
        startDate || new Date().toISOString().split("T")[0];
      const defaultEndDate = endDate || new Date().toISOString().split("T")[0];

      const analysis = await reportsService.getRecordAnalysis({
        start_date: defaultStartDate,
        end_date: defaultEndDate,
      });

      console.log("Record analysis loaded:", analysis);
      setRecordAnalysis(analysis?.data || {});
    } catch (error) {
      console.error("Error loading record analysis:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadDetailedReports = async () => {
    try {
      console.log("Loading detailed reports...");
      setLoading(true);

      // Set default date range if not provided
      const defaultStartDate =
        startDate || new Date().toISOString().split("T")[0];
      const defaultEndDate = endDate || new Date().toISOString().split("T")[0];

      const reports = await reportsService.getDetailedReports({
        start_date: defaultStartDate,
        end_date: defaultEndDate,
      });

      console.log("Detailed reports loaded:", reports);
      // The API returns the data directly, not wrapped in a data property
      setDetailedReports(reports || {});
    } catch (error) {
      console.error("Error loading detailed reports:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load general reports data (Income data)
  const loadGeneralReports = async () => {
    try {
      console.log("Loading income reports...");
      setLoading(true);

      // Prepare API parameters with date filters
      const apiParams = {};
      if (startDate) {
        apiParams.start_date = startDate;
      }
      if (endDate) {
        apiParams.end_date = endDate;
      }

      console.log("API parameters:", apiParams);

      // Get income data with date filtering on API level
      const incomeResponse = await apiService.getAllIncome(apiParams);

      console.log("Income reports loaded:", incomeResponse);
      console.log("Income response type:", typeof incomeResponse);

      // Extract data from response - handle different response formats
      let filteredData = [];
      if (incomeResponse && incomeResponse.data) {
        filteredData = incomeResponse.data;
      } else if (Array.isArray(incomeResponse)) {
        filteredData = incomeResponse;
      } else if (
        incomeResponse &&
        incomeResponse.success &&
        incomeResponse.data
      ) {
        filteredData = incomeResponse.data;
      }

      console.log("Filtered data:", filteredData);
      console.log(
        "Filtered data length:",
        filteredData ? filteredData.length : "null/undefined"
      );

      // Group income by date
      const groupedData = {};
      if (filteredData && filteredData.length > 0) {
        filteredData.forEach((income) => {
          const date = income.start_date;
          if (!groupedData[date]) {
            groupedData[date] = {
              date: date,
              total_income: 0,
              total_records: 0,
              car_types: {},
              records: [],
            };
          }

          const amount = parseFloat(income.income) || 0;
          groupedData[date].total_income += amount;
          groupedData[date].total_records += 1;
          groupedData[date].records.push(income);

          const carType = income.type || income.car_type_id || "نامشخص";
          if (!groupedData[date].car_types[carType]) {
            groupedData[date].car_types[carType] = 0;
          }
          groupedData[date].car_types[carType] += amount;
        });
      } else {
        console.log("No income data found for the selected date range");
      }

      // Convert to array and sort by date
      const sortedData = Object.values(groupedData).sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      );

      console.log("Grouped income data:", sortedData);
      setGeneralReportsData(sortedData);
    } catch (error) {
      console.error("Error loading income reports:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load inspection reports data
  const loadAvailableTables = async () => {
    try {
      setLoadingFilters(true);
      // This would typically come from an API endpoint
      const tables = [
        { value: "App\\Models\\CarType", label: "جدول نوعیت موتر ها" },
        { value: "App\\Models\\CarTypeFee", label: "جدول فیس" },
        { value: "App\\Models\\Income", label: "جدول عواید" },
        { value: "App\\Models\\Parking", label: "جدول پارکینگ" },
        { value: "App\\Models\\ParkingType", label: "جدول نوعیت پارکینگ" },
        { value: "App\\Models\\User", label: "جدول کاربرها" },
        { value: "App\\Models\\UserLog", label: "جدول لاک کاربر ها" },
        { value: "App\\Models\\UserRole", label: "جدول رول های کاربر" },
      ];
      setAvailableTables(tables);
    } catch (error) {
      console.error("Error loading available tables:", error);
    } finally {
      setLoadingFilters(false);
    }
  };

  const loadAvailableUsers = async () => {
    try {
      setLoadingFilters(true);
      console.log("Loading available users...");

      // Try to get users from API
      const response = await apiService.getAllUsers();
      console.log("Users API response:", response);

      // Handle both response formats: {data: [...]} and direct array [...]
      let userArray = [];
      if (response && Array.isArray(response)) {
        // Direct array response
        userArray = response;
      } else if (response && response.data && Array.isArray(response.data)) {
        // Wrapped in data property
        userArray = response.data;
      } else {
        console.warn("Invalid response format, using fallback data");
        // Fallback to static data
        const fallbackUsers = [
          { value: "", label: "همه کاربران" },
          { value: "43", label: "ayoubi" },
          { value: "42", label: "sabor" },
          { value: "41", label: "outtest" },
          { value: "40", label: "intest" },
          { value: "39", label: "mohsan" },
          { value: "38", label: "farid" },
          { value: "37", label: "jalal" },
          { value: "36", label: "Adris" },
          { value: "35", label: "waziri" },
          { value: "34", label: "sam" },
          { value: "33", label: "MOTA" },
          { value: "1", label: "admin" },
        ];
        setAvailableUsers(fallbackUsers);
        console.log("Fallback users set:", fallbackUsers.length, "users");
        return;
      }

      // Process the user array
      const users = [
        { value: "", label: "همه کاربران" }, // Add "All Users" option
        ...userArray.map((user) => ({
          value: user.id.toString(),
          label: user.name || user.username || `کاربر ${user.id}`,
        })),
      ];
      console.log("Processed users:", users);
      setAvailableUsers(users);
      console.log("Available users state set to:", users.length, "users");
    } catch (error) {
      console.error("Error loading available users:", error);
      console.log("Using fallback static user data due to API error");
      // Fallback to static data
      const errorFallbackUsers = [
        { value: "", label: "همه کاربران" },
        { value: "43", label: "ayoubi" },
        { value: "42", label: "sabor" },
        { value: "41", label: "outtest" },
        { value: "40", label: "intest" },
        { value: "39", label: "mohsan" },
        { value: "38", label: "farid" },
        { value: "37", label: "jalal" },
        { value: "36", label: "Adris" },
        { value: "35", label: "waziri" },
        { value: "34", label: "sam" },
        { value: "33", label: "MOTA" },
        { value: "1", label: "admin" },
      ];
      setAvailableUsers(errorFallbackUsers);
      console.log(
        "Error fallback users set:",
        errorFallbackUsers.length,
        "users"
      );
    } finally {
      setLoadingFilters(false);
    }
  };

  const loadInspectionReports = async () => {
    try {
      console.log("Loading inspection reports...");
      setLoading(true);

      // Set default date range if not provided
      const defaultStartDate =
        inspectionStartDate || new Date().toISOString().split("T")[0];
      const defaultEndDate =
        inspectionEndDate || new Date().toISOString().split("T")[0];

      // Use the correct API endpoint for inspection reports with pagination
      const reportData = await reportsService.getReport({
        start_date: defaultStartDate,
        end_date: defaultEndDate,
        table_name: selectedTable,
        user_id: selectedUser,
        // Remove pagination parameters for client-side pagination
        // page: inspectionCurrentPage,
        // per_page: inspectionPageSize,
      });

      // Convert report data to inspection table format
      let convertedData = [];

      console.log("Raw API response:", reportData);

      // Handle the specific API response structure with details array
      if (
        reportData &&
        reportData.details &&
        Array.isArray(reportData.details)
      ) {
        console.log("Processing details array structure");

        reportData.details.forEach((detail, detailIndex) => {
          console.log(`Processing detail ${detailIndex}:`, detail);

          // Process header data
          if (detail.header && Array.isArray(detail.header)) {
            detail.header.forEach((headerItem, headerIndex) => {
              convertedData.push({
                id: headerItem.id || headerIndex + 1,
                user_name: selectedUser
                  ? `کاربر ${selectedUser}`
                  : "همه کاربران",
                table_name: getTableDisplayName(selectedTable),
                action_type: "تعریف نوعیت",
                old_record: "",
                new_record: `نوعیت جدید: ${headerItem.type}`,
                created_at: detail.date || new Date().toISOString(),
              });
            });
          }

          // Process cartypes data
          if (detail.cartypes && Array.isArray(detail.cartypes)) {
            detail.cartypes.forEach((cartype, cartypeIndex) => {
              convertedData.push({
                id: (detailIndex + 1) * 1000 + (cartypeIndex + 1), // Generate unique ID
                user_name: selectedUser
                  ? `کاربر ${selectedUser}`
                  : "همه کاربران",
                table_name: getTableDisplayName(selectedTable),
                action_type: "گزارش آماری",
                old_record: "",
                new_record: `نوعیت: ${cartype.type} | تعداد پارک شده: ${cartype.count}`,
                created_at: detail.date || new Date().toISOString(),
              });
            });
          }
        });
      } else if (
        reportData &&
        reportData.data &&
        Array.isArray(reportData.data)
      ) {
        // Handle traditional user log structure
        convertedData = reportData.data.map((log, index) => {
          console.log(`Processing log ${index}:`, log);

          // Handle the actual data structure with date, totalFee, fees
          if (log.date && (log.totalFee !== undefined || log.fees)) {
            const totalFee = log.totalFee || 0;
            const feesCount = log.fees ? log.fees.length : 0;
            const feesSummary = log.fees
              ? log.fees
                  .map((fee) => `${fee.type || "نوع"}: ${fee.count || 0}`)
                  .join(", ")
              : "";

            return {
              id: log.id || log.ID || `log_${index}`,
              user_name: selectedUser ? `کاربر ${selectedUser}` : "همه کاربران",
              table_name: "گزارش روزانه",
              action_type: "بازرسی سیستم",
              old_record: `تعداد انواع: ${feesCount}`,
              new_record: `مجموع عواید: ${totalFee.toLocaleString()} افغانی | جزئیات: ${
                feesSummary || "هیچ"
              }`,
              created_at: log.date || new Date().toISOString(),
            };
          }

          // Fallback to original logic for other data structures
          return {
            id: log.id || log.ID || `log_${index}`,
            user_name:
              log.userName ||
              log.user_name ||
              log.userName ||
              log.user ||
              log.UserName ||
              "نامشخص",
            table_name:
              log.table_name ||
              log.tableName ||
              log.action ||
              log.Action ||
              log.table ||
              "عملیات",
            action_type:
              log.action_type ||
              log.actionType ||
              log.action ||
              log.Action ||
              log.type ||
              "انجام شده",
            old_record:
              log.old_record ||
              log.oldRecord ||
              log.old_data ||
              log.oldData ||
              log.details ||
              "",
            new_record:
              log.new_record ||
              log.newRecord ||
              log.new_data ||
              log.newData ||
              log.details ||
              "",
            created_at:
              log.created_at ||
              log.createdAt ||
              log.timestamp ||
              log.Timestamp ||
              log.date ||
              log.Date ||
              new Date().toISOString(),
          };
        });
      } else if (reportData && Array.isArray(reportData)) {
        // Handle case where data is directly an array
        convertedData = reportData.map((log, index) => {
          console.log(`Processing log ${index}:`, log);

          // Handle the actual data structure with date, totalFee, fees
          if (log.date && (log.totalFee !== undefined || log.fees)) {
            const totalFee = log.totalFee || 0;
            const feesCount = log.fees ? log.fees.length : 0;
            const feesSummary = log.fees
              ? log.fees
                  .map((fee) => `${fee.type || "نوع"}: ${fee.count || 0}`)
                  .join(", ")
              : "";

            return {
              id: log.id || log.ID || `log_${index}`,
              user_name: selectedUser ? `کاربر ${selectedUser}` : "همه کاربران",
              table_name: "گزارش روزانه",
              action_type: "بازرسی سیستم",
              old_record: `تعداد انواع: ${feesCount}`,
              new_record: `مجموع عواید: ${totalFee.toLocaleString()} افغانی | جزئیات: ${
                feesSummary || "هیچ"
              }`,
              created_at: log.date || new Date().toISOString(),
            };
          }

          // Fallback to original logic for other data structures
          return {
            id: log.id || log.ID || `log_${index}`,
            user_name:
              log.userName ||
              log.user_name ||
              log.userName ||
              log.user ||
              log.UserName ||
              "نامشخص",
            table_name:
              log.table_name ||
              log.tableName ||
              log.action ||
              log.Action ||
              log.table ||
              "عملیات",
            action_type:
              log.action_type ||
              log.actionType ||
              log.action ||
              log.Action ||
              log.type ||
              "انجام شده",
            old_record:
              log.old_record ||
              log.oldRecord ||
              log.old_data ||
              log.oldData ||
              log.details ||
              "",
            new_record:
              log.new_record ||
              log.newRecord ||
              log.new_data ||
              log.newData ||
              log.details ||
              "",
            created_at:
              log.created_at ||
              log.createdAt ||
              log.timestamp ||
              log.Timestamp ||
              log.date ||
              log.Date ||
              new Date().toISOString(),
          };
        });
      }

      console.log("Converted data:", convertedData);

      // Store all data for client-side pagination
      setInspectionAllData(convertedData);

      // Calculate client-side pagination
      const totalRecords = convertedData.length;
      const totalPages = Math.ceil(totalRecords / inspectionPageSize);

      setInspectionTotalRecords(totalRecords);
      setInspectionTotalPages(totalPages);

      // Reset to page 1 if current page is beyond total pages
      if (inspectionCurrentPage > totalPages) {
        setInspectionCurrentPage(1);
      }

      console.log("Pagination Debug:", {
        totalRecords,
        totalPages,
        currentPage: inspectionCurrentPage,
        pageSize: inspectionPageSize,
        startIndex: (inspectionCurrentPage - 1) * inspectionPageSize,
        endIndex:
          (inspectionCurrentPage - 1) * inspectionPageSize + inspectionPageSize,
        dataLength: convertedData.length,
      });
    } catch (error) {
      console.error("Error loading inspection reports:", error);

      // Show user-friendly error message
      if (error.message.includes("Failed to fetch")) {
        console.log("Network error - trying to load cached data");
      }

      // Try to load cached data if API fails
      const cachedData = localStorage.getItem("inspectionReportsData");
      if (cachedData) {
        setInspectionReportsData(JSON.parse(cachedData));
        setInspectionDataSource("cache");
        console.log("Loaded data from cache due to API error");
      } else {
        console.log("No cached data available");
      }
    } finally {
      setLoading(false);
    }
  };

  const clearInspectionCache = () => {
    localStorage.removeItem("inspectionReportsData");
    localStorage.removeItem("inspectionFilters");
    setInspectionReportsData([]);
    setInspectionStartDate("");
    setInspectionEndDate("");
    setSelectedTable("App\\Models\\CarType");
    setSelectedUser("");
    setInspectionDataSource("fresh");
    // Reset pagination
    setInspectionCurrentPage(1);
    setInspectionTotalRecords(0);
    setInspectionTotalPages(0);
  };

  // Load data based on active report
  useEffect(() => {
    console.log("useEffect triggered, activeReport:", activeReport);
    if (activeReport === "parking-status") {
      console.log("Loading parking status data...");
      loadParkingStatusData();
    } else if (activeReport === "car-types") {
      console.log("Loading car types data...");
      loadCarTypesData();
    } else if (activeReport === "employee-performance") {
      console.log("Loading employee performance data...");
      loadEmployeePerformanceData();
    } else if (activeReport === "daily-revenue") {
      console.log("Loading daily revenue data...");
      loadDailyRevenueData();
    } else if (activeReport === "current-parking") {
      console.log("Loading current parking status...");
      loadCurrentParkingStatus();
    } else if (activeReport === "all-car-details") {
      console.log("Loading all car details...");
      loadAllCarDetails();
    } else if (activeReport === "user-records") {
      console.log("Loading user records...");
      loadUserRecords();
    } else if (activeReport === "user-logs") {
      console.log("Loading user logs...");
      loadUserLogs();
    } else if (activeReport === "record-analysis") {
      console.log("Loading record analysis...");
      loadRecordAnalysis();
    } else if (activeReport === "detailed-reports") {
      console.log("Loading detailed reports...");
      loadDetailedReports();
    }
  }, [activeReport, startDate, endDate]);

  // Reset pagination when filters change
  useEffect(() => {
    if (activeTab === "inspection") {
      setInspectionCurrentPage(1);
    }
  }, [selectedTable, selectedUser, inspectionStartDate, inspectionEndDate]);

  // Load data based on active tab (second menu)
  useEffect(() => {
    console.log("useEffect triggered, currentActiveTab:", activeTab);
    if (activeTab === "reports") {
      console.log("Loading general reports...");
      loadGeneralReports();
    } else if (activeTab === "inspection") {
      console.log("Loading inspection reports...");
      loadInspectionReports();
    }
  }, [
    activeTab,
    selectedTable,
    selectedUser,
    inspectionStartDate,
    inspectionEndDate,
    inspectionCurrentPage, // Add pagination dependency
  ]);

  // Load cached inspection data on component mount
  useEffect(() => {
    const loadCachedInspectionData = () => {
      try {
        const cachedData = localStorage.getItem("inspectionReportsData");
        const cachedFilters = localStorage.getItem("inspectionFilters");

        if (cachedData) {
          setInspectionReportsData(JSON.parse(cachedData));
          setInspectionDataSource("cache");
        }

        if (cachedFilters) {
          const filters = JSON.parse(cachedFilters);
          setInspectionStartDate(filters.startDate || "");
          setInspectionEndDate(filters.endDate || "");
          setSelectedTable(filters.table || "App\\Models\\CarType");
          setSelectedUser(filters.user || "");
        }
      } catch (error) {
        console.error("Error loading cached inspection data:", error);
      }
    };

    loadCachedInspectionData();
  }, []);

  // Reload income data when date filters change
  useEffect(() => {
    if (activeTab === "reports") {
      console.log("Date filters changed, reloading income data...");
      loadGeneralReports();
    }
  }, [startDate, endDate]);

  const handleExport = async (type) => {
    try {
      // For now, just log the export request
      console.log("Export requested:", { type, period: dateRange });
      alert("قابلیت خروجی گرفتن در حال توسعه است");
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatRecordData = (recordString) => {
    try {
      // If it's a JSON string, parse and format it
      if (recordString && recordString.startsWith("{")) {
        const parsed = JSON.parse(recordString);
        if (parsed.type && parsed.id) {
          return `شناسه: ${parsed.id} | نوع: ${parsed.type}`;
        }
        if (parsed.type) {
          return `نوع: ${parsed.type}`;
        }
        if (parsed.id) {
          return `شناسه: ${parsed.id}`;
        }
        return JSON.stringify(parsed, null, 2);
      }
      // If it's a count string, return as is
      if (recordString && recordString.startsWith("Count:")) {
        return recordString;
      }
      return recordString || "N/A";
    } catch (error) {
      return recordString || "N/A";
    }
  };

  const formatDate = (dateString) => {
    try {
      if (!dateString) return "N/A";

      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;

      // Format as Persian date and time
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");

      return `${year}-${month}-${day} ${hours}:${minutes}`;
    } catch (error) {
      return dateString || "N/A";
    }
  };

  const getTableDisplayName = (tableName) => {
    const tableMap = {
      "App\\Models\\CarType": "جدول نوعیت موتر ها",
      "App\\Models\\CarTypeFee": "جدول فیس",
      "App\\Models\\Income": "جدول عواید",
      "App\\Models\\Parking": "جدول پارکینگ",
      "App\\Models\\ParkingType": "جدول نوعیت پارکینگ",
      "App\\Models\\User": "جدول کاربرها",
      "App\\Models\\UserLog": "جدول لاک کاربر ها",
      "App\\Models\\UserRole": "جدول رول های کاربر",
    };

    return tableMap[tableName] || tableName || "جدول نامشخص";
  };

  const renderSidebar = () => (
    <div>
      {/* <SidebarReports currentActiveTab={currentActiveTab} setCurrentActiveTab={setCurrentActiveTab} /> */}
    </div>
  );

  const handleTabScrollWheel = (e) => {
    if (e.deltaY !== 0) {
      e.preventDefault();
      e.currentTarget.scrollLeft += e.deltaY;
    }
  };

  const renderDailyReportTabs = () => (
    <div
      className="d-flex tab-scroll-container"
      style={{
        marginRight: "40px",
        overflowX: "auto",
        whiteSpace: "nowrap",
        scrollbarColor: "#2563eb #e5e7eb",
        scrollbarWidth: "thin",
      }}
      onWheel={handleTabScrollWheel}
    >
      <Button
        className={`m-2 ${
          activeReport === "parking-status"
            ? "active-report-btn"
            : "inactive-report-btn"
        }`}
        onClick={() => handleReportChange("parking-status")}
        style={{
          fontSize: "16px",
          padding: "24px 40px",
          minHeight: "72px",
          display: "inline-block",
          width: "auto",
          whiteSpace: "nowrap",
        }}
      >
        حالت و وضعیت پارکنیگ
      </Button>
      <Button
        className={`m-2 ${
          activeReport === "car-types"
            ? "active-report-btn"
            : "inactive-report-btn"
        }`}
        onClick={() => handleReportChange("car-types")}
        style={{
          fontSize: "16px",
          padding: "24px 40px",
          minHeight: "72px",
          display: "inline-block",
          width: "auto",
          whiteSpace: "nowrap",
        }}
      >
        حالت و وضعیت از نوعیت موتر های پارک شده
      </Button>
      <Button
        className={`m-2 ${
          activeReport === "employee-performance"
            ? "active-report-btn"
            : "inactive-report-btn"
        }`}
        onClick={() => handleReportChange("employee-performance")}
        style={{
          fontSize: "16px",
          padding: "24px 40px",
          minHeight: "72px",
          display: "inline-block",
          width: "auto",
          whiteSpace: "nowrap",
        }}
      >
        حالت و وضعیت از کارکرد کارمندان شیفت وردی و خروجی پارکنیگ
      </Button>
      <Button
        className={`m-2 ${
          activeReport === "daily-revenue"
            ? "active-report-btn"
            : "inactive-report-btn"
        }`}
        onClick={() => handleReportChange("daily-revenue")}
        style={{
          fontSize: "16px",
          padding: "24px 40px",
          minHeight: "72px",
          display: "inline-block",
          width: "auto",
          whiteSpace: "nowrap",
        }}
      >
        عواید روزانه
      </Button>
      <Button
        className={`m-2 ${
          activeReport === "current-parking"
            ? "active-report-btn"
            : "inactive-report-btn"
        }`}
        onClick={() => handleReportChange("current-parking")}
        style={{
          fontSize: "16px",
          padding: "24px 40px",
          minHeight: "72px",
          display: "inline-block",
          width: "auto",
          whiteSpace: "nowrap",
        }}
      >
        وضعیت فعلی پارکینگ
      </Button>
      <Button
        className={`m-2 ${
          activeReport === "all-car-details"
            ? "active-report-btn"
            : "inactive-report-btn"
        }`}
        onClick={() => handleReportChange("all-car-details")}
        style={{
          fontSize: "16px",
          padding: "24px 40px",
          minHeight: "72px",
          display: "inline-block",
          width: "auto",
          whiteSpace: "nowrap",
        }}
      >
        جزئیات تمام موترها
      </Button>
      {/*
      <Button ...> ... </Button>
      ...
      */}
    </div>
  );

  const renderParkingStatusReport = () => (
    <div className="container mt-4">
      {/* Date Range Filter */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card shadow-sm rounded-3">
            <div className="card-header bg-light">
              <h6 className="mb-0">فیلتر تاریخ</h6>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">تاریخ شروع</label>
                  <input
                    type="date"
                    className="form-control"
                    value={startDate}
                    onChange={handleStartDateChange}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">تاریخ پایان</label>
                  <input
                    type="date"
                    className="form-control"
                    value={endDate}
                    onChange={handleEndDateChange}
                  />
                </div>
                <div className="col-md-4 d-flex align-items-end">
                  <button
                    className="btn btn-primary me-2"
                    onClick={() => loadParkingStatusData()}
                  >
                    <RefreshCw className="w-4 h-4 me-1" />
                    بروزرسانی
                  </button>
                  <button
                    className="btn btn-outline-secondary"
                    onClick={resetDatesToToday}
                  >
                    امروز
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Described Cars Section */}
        <div className="col-6">
          <div className="card shadow-sm rounded-3 h-100">
            <div
              className="card-header d-flex justify-content-between align-items-center bg-primary text-white rounded-top-3"
              style={{ minHeight: "48px" }}
            >
              <span
                style={{
                  fontWeight: 700,
                  fontSize: "1.35rem",
                  padding: "8px 0",
                  marginBottom: "12px",
                  display: "inline-block",
                  marginLeft: "32px",
                }}
              >
                وضعیت پارکینگ (موترهای توضیح شده)
              </span>
              <Button
                className="btn btn-light btn-sm"
                onClick={refreshData}
                style={{ borderRadius: "6px" }}
              >
                <RefreshCw className="w-4 h-4 text-primary" />
              </Button>
            </div>
            <div className="card-body p-3">
              {/* Summary Statistics */}
              <div className="row mb-3">
                <div className="col-6">
                  <div className="text-center p-2 bg-light rounded">
                    <div className="h5 mb-1 text-primary">
                      {parkingStatusDescribed.total_cars_in_parking}
                    </div>
                    <small className="text-muted">موجود در پارکینگ</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-center p-2 bg-light rounded">
                    <div className="h5 mb-1 text-success">
                      {parkingStatusDescribed.total_cars_entered}
                    </div>
                    <small className="text-muted">کل ورودی</small>
                  </div>
                </div>
              </div>

              {/* Chart */}
              <div style={{ minHeight: "250px" }}>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart
                    data={[
                      {
                        name: "موجود",
                        value: parkingStatusDescribed.total_cars_in_parking,
                      },
                      {
                        name: "ورودی",
                        value: parkingStatusDescribed.total_cars_entered,
                      },
                      {
                        name: "خروجی",
                        value: parkingStatusDescribed.total_cars_exited,
                      },
                      {
                        name: "صرف نظر",
                        value: parkingStatusDescribed.total_cars_rejected,
                      },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Car Type Details */}
              {carTypesDescribed.length > 0 && (
                <div className="mt-3">
                  <h6 className="mb-2">جزئیات بر اساس نوع موتر:</h6>
                  <div className="table-responsive">
                    <table className="table table-sm">
                      <thead>
                        <tr>
                          <th>نوع موتر</th>
                          <th>کل</th>
                          <th>موجود</th>
                          <th>خروجی</th>
                          <th>صرف نظر</th>
                        </tr>
                      </thead>
                      <tbody>
                        {carTypesDescribed.map((carType, index) => (
                          <tr key={index}>
                            <td>{carType.car_type}</td>
                            <td>{carType.total}</td>
                            <td>{carType.in_parking}</td>
                            <td>{carType.exited}</td>
                            <td>{carType.rejected}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Undescribed Cars Section */}
        <div className="col-6">
          <div className="card shadow-sm rounded-3 h-100">
            <div
              className="card-header d-flex justify-content-between align-items-center bg-primary text-white rounded-top-3"
              style={{ minHeight: "48px" }}
            >
              <span
                style={{
                  fontWeight: 700,
                  fontSize: "1.35rem",
                  padding: "8px 0",
                  marginBottom: "12px",
                  display: "inline-block",
                }}
              >
                وضعیت پارکینگ (موترهای توضیح نشده)
              </span>
              <Button
                className="btn btn-light btn-sm"
                onClick={refreshData}
                style={{ borderRadius: "6px" }}
              >
                <RefreshCw className="w-4 h-4 text-primary" />
              </Button>
            </div>
            <div className="card-body p-3">
              {/* Summary Statistics */}
              <div className="row mb-3">
                <div className="col-6">
                  <div className="text-center p-2 bg-light rounded">
                    <div className="h5 mb-1 text-warning">
                      {parkingStatusUndescribed.total_cars_in_parking}
                    </div>
                    <small className="text-muted">موجود در پارکینگ</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-center p-2 bg-light rounded">
                    <div className="h5 mb-1 text-success">
                      {parkingStatusUndescribed.total_cars_entered}
                    </div>
                    <small className="text-muted">کل ورودی</small>
                  </div>
                </div>
              </div>

              {/* Chart */}
              <div style={{ minHeight: "250px" }}>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart
                    data={[
                      {
                        name: "موجود",
                        value: parkingStatusUndescribed.total_cars_in_parking,
                      },
                      {
                        name: "ورودی",
                        value: parkingStatusUndescribed.total_cars_entered,
                      },
                      {
                        name: "خروجی",
                        value: parkingStatusUndescribed.total_cars_exited,
                      },
                      {
                        name: "صرف نظر",
                        value: parkingStatusUndescribed.total_cars_rejected,
                      },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Car Type Details */}
              {carTypesUndescribed.length > 0 && (
                <div className="mt-3">
                  <h6 className="mb-2">جزئیات بر اساس نوع موتر:</h6>
                  <div className="table-responsive">
                    <table className="table table-sm">
                      <thead>
                        <tr>
                          <th>نوع موتر</th>
                          <th>کل</th>
                          <th>موجود</th>
                          <th>خروجی</th>
                          <th>صرف نظر</th>
                        </tr>
                      </thead>
                      <tbody>
                        {carTypesUndescribed.map((carType, index) => (
                          <tr key={index}>
                            <td>{carType.car_type}</td>
                            <td>{carType.total}</td>
                            <td>{carType.in_parking}</td>
                            <td>{carType.exited}</td>
                            <td>{carType.rejected}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCarTypesReport = () => (
    <div className="container mt-4">
      <div className="row g-4">
        {/* Described Cars Section */}
        <div className="col-6">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6
              style={{ fontWeight: 600, fontSize: "1rem", marginBottom: "8px" }}
            >
              حالت و وضعیت از نوعیت موتر هایکه بل توضیح گردیده است.
            </h6>
            <Button className="btn btn-primary m-1" onClick={refreshData}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
          <div className="table-responsive">
            <table className="table table-bordered table-striped-columns mt-4">
              <tbody>
                {carTypesDescribed.map((carType, index) => (
                  <tr key={index}>
                    <th
                      style={{
                        backgroundColor: "#0d6efd",
                        color: "white",
                        textAlign: "right",
                        padding: "5px",
                      }}
                    >
                      {carType.carType}
                    </th>
                    <td style={{ padding: "1px" }}>{carType.count}</td>
                  </tr>
                ))}
                {carTypesDescribed.length === 0 && (
                  <tr>
                    <td
                      colSpan="2"
                      style={{ textAlign: "center", padding: "10px" }}
                    >
                      هیچ داده‌ای موجود نیست
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div id="chart" style={{ minHeight: "320px" }}>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={carTypesDescribed.map((carType) => ({
                  name: carType.carType,
                  value: carType.count,
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        {/* Undescribed Cars Section */}
        <div className="col-6">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6
              style={{ fontWeight: 600, fontSize: "1rem", marginBottom: "8px" }}
            >
              حالت و وضعیت از نوعیت موتر هایکه بل توضیح نگردیده است.
            </h6>
            <Button className="btn btn-primary m-1" onClick={refreshData}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
          <div className="table-responsive">
            <table className="table table-bordered table-striped-columns mt-4">
              <tbody>
                {carTypesUndescribed.map((carType, index) => (
                  <tr key={index}>
                    <th
                      style={{
                        backgroundColor: "#0d6efd",
                        color: "white",
                        textAlign: "right",
                        padding: "5px",
                      }}
                    >
                      {carType.carType}
                    </th>
                    <td style={{ padding: "1px" }}>{carType.count}</td>
                  </tr>
                ))}
                {carTypesUndescribed.length === 0 && (
                  <tr>
                    <td
                      colSpan="2"
                      style={{ textAlign: "center", padding: "10px" }}
                    >
                      هیچ داده‌ای موجود نیست
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div id="chart2" style={{ minHeight: "320px" }}>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={carTypesUndescribed.map((carType) => ({
                  name: carType.carType,
                  value: carType.count,
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );

  const renderEmployeePerformanceReport = () => (
    <div className="container mt-4">
      {/* Date Range Selection */}
      {/* <div className="row mb-4">
        <div className="col-md-12">
          <div className="card">
            <div className="card-header">
              <h6 className="mb-0">انتخاب بازه زمانی</h6>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-3">
                  <label>از تاریخ</label>
                  <input
                    type="date"
                    className="form-control"
                    value={startDate}
                    onChange={handleStartDateChange}
                    max={endDate}
                  />
                </div>
                <div className="col-md-3">
                  <label>تا تاریخ</label>
                  <input
                    type="date"
                    className="form-control"
                    value={endDate}
                    onChange={handleEndDateChange}
                    min={startDate}
                  />
                </div>
                <div className="col-md-3 d-flex align-items-end">
                  <Button
                    className="btn btn-primary me-2"
                    onClick={loadEmployeePerformanceData}
                    disabled={loading}
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                    />
                    بارگذاری داده‌ها
                  </Button>
                </div>
                <div className="col-md-3 d-flex align-items-end">
                  <Button
                    className="btn btn-secondary"
                    onClick={resetDatesToToday}
                  >
                    امروز
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> */}

      <div className="row g-4">
        {/* Entry Shift Section */}
        <div className="col-12 mb-4">
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                حالت و وضعیت از کارکرد کارمندان شیفت وردی پارکنیگ
              </h5>
            </div>
            <div className="card-body">
              <div className="row">
                {/* Bar Chart */}
                <div className="col-md-8">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="d-flex align-items-center">
                      <RefreshCw
                        className="w-4 h-4 me-2"
                        style={{ cursor: "pointer" }}
                        onClick={refreshData}
                      />
                    </div>
                    <div className="d-flex align-items-center">
                      <i
                        className="bi bi-list"
                        style={{ cursor: "pointer" }}
                      ></i>
                    </div>
                  </div>
                  <div style={{ height: "300px" }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={employeeWorkInShift.map((emp, index) => ({
                          name: emp.name || `کارمند ${index + 1}`,
                          value: emp.count || emp.hours || 1,
                        }))}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="name"
                          fontSize={12}
                          tick={{ fill: "#333" }}
                        />
                        <YAxis
                          fontSize={12}
                          tick={{ fill: "#333" }}
                          domain={[0, "dataMax + 100"]}
                        />
                        <Tooltip
                          formatter={(value, name) => [value, "تعداد"]}
                          labelStyle={{ color: "#333" }}
                        />
                        <Bar
                          dataKey="value"
                          fill="#006666"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                {/* Data List */}
                <div className="col-md-4">
                  <div className="h-100 d-flex flex-column">
                    <div className="flex-grow-1">
                      {employeeWorkInShift.length > 0 ? (
                        employeeWorkInShift.map((employee, index) => (
                          <div
                            key={index}
                            className="d-flex justify-content-between align-items-center p-2 mb-2"
                            style={{
                              backgroundColor: "#007bff",
                              color: "white",
                              borderRadius: "6px",
                              fontSize: "14px",
                            }}
                          >
                            <span>{employee.count || employee.hours || 0}</span>
                            <span>
                              {employee.name || `کارمند ${index + 1}`}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-muted p-4">
                          هیچ داده‌ای موجود نیست
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Exit Shift Section */}
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                حالت و وضعیت از کارکرد کارمندان شیفت خروجی پارکنیگ
              </h5>
            </div>
            <div className="card-body">
              <div className="row">
                {/* Bar Chart */}
                <div className="col-md-8">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="d-flex align-items-center">
                      <RefreshCw
                        className="w-4 h-4 me-2"
                        style={{ cursor: "pointer" }}
                        onClick={refreshData}
                      />
                    </div>
                    <div className="d-flex align-items-center">
                      <i
                        className="bi bi-list"
                        style={{ cursor: "pointer" }}
                      ></i>
                    </div>
                  </div>
                  <div style={{ height: "300px" }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={employeeWorkOutShift.map((emp, index) => ({
                          name: emp.name || `کارمند ${index + 1}`,
                          value: emp.count || emp.hours || 1,
                        }))}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="name"
                          fontSize={12}
                          tick={{ fill: "#333" }}
                        />
                        <YAxis
                          fontSize={12}
                          tick={{ fill: "#333" }}
                          domain={[0, "dataMax + 100"]}
                        />
                        <Tooltip
                          formatter={(value, name) => [value, "تعداد"]}
                          labelStyle={{ color: "#333" }}
                        />
                        <Bar
                          dataKey="value"
                          fill="#87CEEB"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                {/* Data List */}
                <div className="col-md-4">
                  <div className="h-100 d-flex flex-column">
                    <div className="flex-grow-1">
                      {employeeWorkOutShift.length > 0 ? (
                        employeeWorkOutShift.map((employee, index) => (
                          <div
                            key={index}
                            className="d-flex justify-content-between align-items-center p-2 mb-2"
                            style={{
                              backgroundColor: "#007bff",
                              color: "white",
                              borderRadius: "6px",
                              fontSize: "14px",
                            }}
                          >
                            <span>{employee.count || employee.hours || 0}</span>
                            <span>
                              {employee.name || `کارمند ${index + 1}`}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-muted p-4">
                          هیچ داده‌ای موجود نیست
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderDailyRevenueReport = () => (
    <div className="container mt-4">
      {/* Revenue Report Filters */}
      <div className="row m-2" style={{ rowGap: "8px" }}>
        <div className="col-md-3">
          <label>کاربر</label>
          <select
            className="form-control form-select"
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            disabled={loadingFilters}
          >
            {loadingFilters ? (
              <option>در حال بارگذاری...</option>
            ) : (
              availableUsers.map((user) => (
                <option key={user.value} value={user.value}>
                  {user.label}
                </option>
              ))
            )}
          </select>
        </div>
        <div className="col-md-3">
          <label>آغاز تاریخ راپور</label>
          <input
            type="date"
            className="form-control"
            value={startDate}
            onChange={handleStartDateChange}
            max={endDate}
          />
        </div>
        <div className="col-md-3">
          <label>ختم تاریخ راپور</label>
          <input
            type="date"
            className="form-control"
            value={endDate}
            onChange={handleEndDateChange}
            min={startDate}
          />
        </div>
        <div className="col-md-3">
          <label></label>
          <br />
          <div className="d-flex gap-2 flex-wrap">
            <Button
              className="btn btn-success d-flex align-items-center"
              type="button"
              onClick={loadDailyRevenueData}
              disabled={loading}
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                style={{ marginLeft: 6 }}
              />
              <span>بارگذاری عواید</span>
            </Button>
            <Button
              className="btn btn-info d-flex align-items-center"
              type="button"
              onClick={loadAvailableUsers}
              disabled={loadingFilters}
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingFilters ? "animate-spin" : ""}`}
                style={{ marginLeft: 6 }}
              />
              <span>بارگذاری کاربران</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Date Control Buttons */}
      <div className="row m-2 mb-3">
        <div className="col-md-12">
          <div className="d-flex gap-2 flex-wrap">
            <Button
              className="btn btn-outline-primary btn-sm"
              type="button"
              onClick={resetDatesToToday}
            >
              <span>امروز</span>
            </Button>
            <Button
              className="btn btn-outline-secondary btn-sm"
              type="button"
              onClick={clearDateRange}
            >
              <span>پاک کردن تاریخ (امروز پیش‌فرض)</span>
            </Button>
            <div
              className={`small ${
                startDate && endDate ? "text-success" : "text-info"
              }`}
            >
              {startDate && endDate ? (
                <span>
                  📅 <strong>تاریخ انتخاب شده:</strong> {startDate} تا {endDate}
                </span>
              ) : (
                <span>
                  📅 <strong>استفاده از تاریخ امروز (پیش‌فرض)</strong>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Report */}
      <div className="row">
        <div className="col-md-12 d-flex justify-content-between justify-content-center">
          <div>
            <h5>حالت و وضعیت از عواید روزمره به اساس کارکرد کارمندان</h5>
            {dailyRevenueData.length > 0 && (
              <small className="text-muted">
                📊 نمایش {dailyRevenueData.length} کارمند
                {startDate && endDate
                  ? ` برای دوره ${startDate} تا ${endDate}`
                  : " برای امروز"}
              </small>
            )}
          </div>
          <Button className="btn btn-primary m-1" onClick={refreshData}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        <div className="col-md-6">
          <div className="table-responsive">
            <table className="table table-bordered table-striped-columns mt-4">
              <tbody>
                {dailyRevenueData.length > 0 ? (
                  dailyRevenueData.map((revenue, index) => (
                    <tr key={index}>
                      <th
                        style={{
                          backgroundColor: "#0d6efd",
                          color: "white",
                          textAlign: "right",
                          padding: "5px",
                        }}
                      >
                        {revenue.user || `کارمند ${index + 1}`}
                      </th>
                      <td style={{ padding: "1px" }}>
                        {formatCurrency(revenue.sum || revenue.fee || 0)} (
                        {revenue.count || 0} موتر)
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="2"
                      style={{ textAlign: "center", padding: "10px" }}
                    >
                      هیچ داده‌ای موجود نیست
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-md-6">
          <div id="chart" style={{ minHeight: "410px" }}>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart
                data={dailyRevenueData.map((revenue, index) => ({
                  name: revenue.user || `کارمند ${index + 1}`,
                  value: revenue.sum || revenue.fee || 0,
                  count: revenue.count || 0,
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#8884d8" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCurrentParkingStatus = () => (
    <div className="container mt-4">
      {/* Date Range Form */}
      <div className="row mb-3">
        <div className="col-md-12">
          <div className="card">
            <div className="card-header">
              <h6 className="mb-0">فیلتر تاریخ</h6>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-4">
                  <label className="form-label">آغاز تاریخ راپور*</label>
                  <input
                    type="date"
                    className="form-control"
                    value={startDate}
                    onChange={handleStartDateChange}
                    min="2020-01-01"
                    max={endDate}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">ختم تاریخ راپور*</label>
                  <input
                    type="date"
                    className="form-control"
                    value={endDate}
                    onChange={handleEndDateChange}
                    min={startDate}
                    max="2030-12-31"
                  />
                </div>
                <div className="col-md-4 d-flex align-items-end">
                  {/* <Button
                    className="btn btn-primary"
                    onClick={loadCurrentParkingStatus}
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="spinner-border spinner-border-sm me-2" />
                    ) : (
                      <RefreshCw className="w-4 h-4 me-2" />
                    )}
                    بارگذاری داده‌ها
                  </Button> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Current Parking Status */}
      <div className="row">
        <div className="col-md-12 d-flex justify-content-between justify-content-center">
          <h5>وضعیت فعلی پارکینگ</h5>
          <Button
            className="btn btn-primary m-1"
            onClick={loadCurrentParkingStatus}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>

        <div className="col-md-12">
          <div className="table-responsive">
            <table className="table table-bordered table-striped mt-4">
              <thead>
                <tr>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    کد
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    شماره پلیت
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    نوع موتر
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    نوع پارکینگ
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    وضعیت
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    زمان ورود
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    زمان خروج
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    هزینه
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    کارمند ورود
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    کارمند خروج
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentParkingStatus.length > 0 ? (
                  currentParkingStatus.map((record, index) => (
                    <tr key={index}>
                      <td>{record.code}</td>
                      <td>{record.plate_number}</td>
                      <td>{record.carType}</td>
                      <td>{record.parkingType}</td>
                      <td>
                        <Badge
                          variant={
                            record.status === 1
                              ? "warning"
                              : record.status === 2
                              ? "success"
                              : "danger"
                          }
                        >
                          {record.status === 1
                            ? "در پارکینگ"
                            : record.status === 2
                            ? "خارج شده"
                            : "رد شده"}
                        </Badge>
                      </td>
                      <td>
                        {new Date(record.entryTime).toLocaleString("fa-IR")}
                      </td>
                      <td>
                        {record.exitTime
                          ? new Date(record.exitTime).toLocaleString("fa-IR")
                          : "-"}
                      </td>
                      <td>{formatCurrency(record.fee || 0)}</td>
                      <td>{record.inUserName}</td>
                      <td>{record.outUserName || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="10"
                      style={{ textAlign: "center", padding: "10px" }}
                    >
                      هیچ داده‌ای موجود نیست
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAllCarDetails = () => (
    <div className="container mt-4">
      <div className="d-flex justify-content-between">
        <div></div>
      </div>

      {/* Date Range Form */}
      {renderDateRangeForm()}

      {/* All Car Details */}
      <div className="row">
        <div className="col-md-12 d-flex justify-content-between justify-content-center">
          <h5>جزئیات تمام موترها</h5>
          <Button className="btn btn-primary m-1" onClick={loadAllCarDetails}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        <div className="col-md-12">
          <div className="table-responsive">
            <table className="table table-bordered table-striped mt-4">
              <thead>
                <tr>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    کد
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    شماره پلیت
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    نوع موتر
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    نوع پارکینگ
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    وضعیت
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    زمان ورود
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    زمان خروج
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    هزینه
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    کارمند ورود
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    کارمند خروج
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    وضعیت صورتحساب
                  </th>
                </tr>
              </thead>
              <tbody>
                {allCarDetails.length > 0 ? (
                  allCarDetails.map((record, index) => (
                    <tr key={index}>
                      <td>{record.code}</td>
                      <td>{record.plate_number || "-"}</td>
                      <td>{record.car_type}</td>
                      <td>{record.parking_type}</td>
                      <td>
                        <Badge
                          variant={
                            record.status === "1"
                              ? "warning"
                              : record.status === "2"
                              ? "success"
                              : "danger"
                          }
                        >
                          {record.status === "1"
                            ? "در پارکینگ"
                            : record.status === "2"
                            ? "خارج شده"
                            : "رد شده"}
                        </Badge>
                      </td>
                      <td>
                        {new Date(record.created_at).toLocaleString("fa-IR")}
                      </td>
                      <td>
                        {record.status === "2" && record.updated_at
                          ? new Date(record.updated_at).toLocaleString("fa-IR")
                          : "-"}
                      </td>
                      <td>{formatCurrency(record.fee || 0)}</td>
                      <td>{record.created_by}</td>
                      <td>{record.updated_by || "-"}</td>
                      <td>
                        <Badge
                          variant={
                            record.bill_status === "true"
                              ? "success"
                              : "warning"
                          }
                        >
                          {record.bill_status === "true"
                            ? "توضیح شده"
                            : "توضیح نشده"}
                        </Badge>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="11"
                      style={{ textAlign: "center", padding: "10px" }}
                    >
                      هیچ داده‌ای موجود نیست
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {allCarDetailsTotalPages > 1 && (
            <div className="d-flex justify-content-center mt-4">
              <nav aria-label="All Car Details Pagination">
                <ul className="pagination">
                  {/* Previous Button */}
                  <li
                    className={`page-item ${
                      allCarDetailsCurrentPage === 1 ? "disabled" : ""
                    }`}
                  >
                    <button
                      className="page-link"
                      onClick={() =>
                        handleAllCarDetailsPageChange(
                          allCarDetailsCurrentPage - 1
                        )
                      }
                      disabled={allCarDetailsCurrentPage === 1}
                    >
                      قبلی
                    </button>
                  </li>

                  {/* Page Numbers */}
                  {Array.from(
                    { length: allCarDetailsTotalPages },
                    (_, i) => i + 1
                  ).map((page) => (
                    <li
                      key={page}
                      className={`page-item ${
                        page === allCarDetailsCurrentPage ? "active" : ""
                      }`}
                    >
                      <button
                        className="page-link"
                        onClick={() => handleAllCarDetailsPageChange(page)}
                      >
                        {page}
                      </button>
                    </li>
                  ))}

                  {/* Next Button */}
                  <li
                    className={`page-item ${
                      allCarDetailsCurrentPage === allCarDetailsTotalPages
                        ? "disabled"
                        : ""
                    }`}
                  >
                    <button
                      className="page-link"
                      onClick={() =>
                        handleAllCarDetailsPageChange(
                          allCarDetailsCurrentPage + 1
                        )
                      }
                      disabled={
                        allCarDetailsCurrentPage === allCarDetailsTotalPages
                      }
                    >
                      بعدی
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}

          {/* Pagination Info */}
          {allCarDetailsTotalRecords > 0 && (
            <div className="text-center mt-2">
              <small className="text-muted">
                نمایش{" "}
                {(allCarDetailsCurrentPage - 1) * allCarDetailsPageSize + 1} تا{" "}
                {Math.min(
                  allCarDetailsCurrentPage * allCarDetailsPageSize,
                  allCarDetailsTotalRecords
                )}{" "}
                از {allCarDetailsTotalRecords} رکورد
              </small>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderUserRecords = () => (
    <div className="container mt-4">
      <div className="d-flex justify-content-between">
        <div></div>
      </div>

      {/* Date Range Form */}
      {renderDateRangeForm()}

      {/* User Records */}
      <div className="row">
        <div className="col-md-12 d-flex justify-content-between justify-content-center">
          <h5>سوابق کاربران</h5>
          <Button className="btn btn-primary m-1" onClick={loadUserRecords}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        <div className="col-md-12">
          <div className="table-responsive">
            <table className="table table-bordered table-striped mt-4">
              <thead>
                <tr>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    نام کاربر
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    نوع عملیه
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    جدول
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    حالت اولی
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    حالت جدید
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    تاریخ و زمان
                  </th>
                </tr>
              </thead>
              <tbody>
                {userRecords.length > 0 ? (
                  userRecords.map((record, index) => (
                    <tr key={index}>
                      <td>{record.user_name || "نامشخص"}</td>
                      <td>{record.operation_type || "نامشخص"}</td>
                      <td>{record.table_name || "نامشخص"}</td>
                      <td>{record.old_state || "-"}</td>
                      <td>{record.new_state || "-"}</td>
                      <td>
                        {new Date(record.created_at).toLocaleString("fa-IR")}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      style={{ textAlign: "center", padding: "10px" }}
                    >
                      هیچ داده‌ای موجود نیست
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderUserLogs = () => (
    <div className="container mt-4">
      <div className="d-flex justify-content-between">
        <div></div>
      </div>

      {/* Date Range Form */}
      {renderDateRangeForm()}

      {/* User Logs */}
      <div className="row">
        <div className="col-md-12 d-flex justify-content-between justify-content-center">
          <h5>لاگ‌های کاربران</h5>
          <Button className="btn btn-primary m-1" onClick={loadUserLogs}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        <div className="col-md-12">
          <div className="table-responsive">
            <table className="table table-bordered table-striped mt-4">
              <thead>
                <tr>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    نام کاربر
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    نوع لاگ
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    توضیحات
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    تاریخ و زمان
                  </th>
                </tr>
              </thead>
              <tbody>
                {userLogs.length > 0 ? (
                  userLogs.map((log, index) => (
                    <tr key={index}>
                      <td>{log.user_name || "نامشخص"}</td>
                      <td>{log.log_type || "نامشخص"}</td>
                      <td>{log.description || "-"}</td>
                      <td>
                        {new Date(log.created_at).toLocaleString("fa-IR")}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="4"
                      style={{ textAlign: "center", padding: "10px" }}
                    >
                      هیچ داده‌ای موجود نیست
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderRecordAnalysis = () => (
    <div className="container mt-4">
      <div className="d-flex justify-content-between">
        <div></div>
      </div>

      {/* Date Range Form */}
      {renderDateRangeForm()}

      {/* Record Analysis */}
      <div className="row">
        <div className="col-md-12 d-flex justify-content-between justify-content-center">
          <h5>تحلیل ریکوردها</h5>
          <Button className="btn btn-primary m-1" onClick={loadRecordAnalysis}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        <div className="col-md-12">
          <div className="table-responsive">
            <table className="table table-bordered table-striped mt-4">
              <thead>
                <tr>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    کاربر
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    جدول
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    تعداد عملیات
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    آخرین عملیات
                  </th>
                  <th style={{ backgroundColor: "#0d6efd", color: "white" }}>
                    وضعیت
                  </th>
                </tr>
              </thead>
              <tbody>
                {recordAnalysis.length > 0 ? (
                  recordAnalysis.map((analysis, index) => (
                    <tr key={index}>
                      <td>{analysis.user_name || "نامشخص"}</td>
                      <td>{analysis.table_name || "نامشخص"}</td>
                      <td>{analysis.operation_count || 0}</td>
                      <td>
                        {analysis.last_operation
                          ? new Date(analysis.last_operation).toLocaleString(
                              "fa-IR"
                            )
                          : "-"}
                      </td>
                      <td>
                        <Badge
                          variant={
                            analysis.status === "active" ? "success" : "warning"
                          }
                        >
                          {analysis.status === "active" ? "فعال" : "غیرفعال"}
                        </Badge>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      style={{ textAlign: "center", padding: "10px" }}
                    >
                      هیچ داده‌ای موجود نیست
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderDetailedReports = () => (
    <div className="container mt-4">
      <div className="d-flex justify-content-between">
        <div></div>
      </div>

      {/* Date Range Form */}
      {renderDateRangeForm()}

      {/* Detailed Reports */}
      <div className="row">
        <div className="col-md-12 d-flex justify-content-between justify-content-center">
          <h5>گزارشات تفصیلی</h5>
          <Button className="btn btn-primary m-1" onClick={loadDetailedReports}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        <div className="col-md-12">
          {detailedReports &&
          detailedReports.details &&
          detailedReports.details.length > 0 ? (
            detailedReports.details.map((detail, index) => (
              <div key={index} className="card mb-4">
                <div className="card-header">
                  <h6 className="mb-0">
                    تاریخ: {new Date(detail.date).toLocaleDateString("fa-IR")}
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row">
                    {/* Header Information */}
                    <div className="col-md-6">
                      <h6>اطلاعات هدر:</h6>
                      <div className="table-responsive">
                        <table className="table table-sm table-bordered">
                          <thead>
                            <tr>
                              <th
                                style={{
                                  backgroundColor: "#0d6efd",
                                  color: "white",
                                }}
                              >
                                شناسه
                              </th>
                              <th
                                style={{
                                  backgroundColor: "#0d6efd",
                                  color: "white",
                                }}
                              >
                                نوع
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {detail.header &&
                              detail.header.map((header, headerIndex) => (
                                <tr key={headerIndex}>
                                  <td>{header.id}</td>
                                  <td>{header.type}</td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Car Types Information */}
                    <div className="col-md-6">
                      <h6>انواع موتر:</h6>
                      <div className="table-responsive">
                        <table className="table table-sm table-bordered">
                          <thead>
                            <tr>
                              <th
                                style={{
                                  backgroundColor: "#0d6efd",
                                  color: "white",
                                }}
                              >
                                نوع موتر
                              </th>
                              <th
                                style={{
                                  backgroundColor: "#0d6efd",
                                  color: "white",
                                }}
                              >
                                تعداد
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {detail.cartypes &&
                              detail.cartypes.map((cartype, cartypeIndex) => (
                                <tr key={cartypeIndex}>
                                  <td>{cartype.type}</td>
                                  <td>{cartype.count}</td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="alert alert-info text-center">
              هیچ داده‌ای موجود نیست
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderDateRangeForm = () => (
    <div className="row justify-content-end m-0">
      <div className="col-md-8">
        <form className="ng-untouched ng-pristine ng-invalid">
          <div className="row col-md-12">
            <div className="col-md-2">
              <label>
                آغاز تاریخ راپور<span className="text-danger">*</span>
              </label>
              <input
                type="date"
                className="form-control mt-1 bg-light"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                max={endDate}
              />
            </div>
            <div className="col-md-2">
              <label>
                ختم تاریخ راپور<span className="text-danger">*</span>
              </label>
              <input
                type="date"
                className="form-control mt-1 bg-light"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
              />
            </div>
            <div className="col-md-4">
              <label>نوعیت راپور</label>
              <select
                className="form-control form-select"
                value={selectedReportType}
                onChange={handleReportTypeChange}
              >
                <option value="1">گزارش عوایدادی</option>
                <option value="2">
                  گزارش از تعداد نوعیت موتر های پارک شده.
                </option>
              </select>
            </div>
          </div>
        </form>
      </div>
    </div>
  );

  const renderGeneralReports = () => (
    <div className="container mt-4">
      <div className="row">
        <div className="col-md-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0" style={{ fontSize: "1rem" }}>
                گزارشات عواید
              </h5>
              <Button
                className="btn btn-primary d-flex align-items-center"
                onClick={loadGeneralReports}
                disabled={loading}
              >
                <RefreshCw
                  className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                  style={{ marginLeft: 6 }}
                />
                <span>بارگذاری مجدد</span>
              </Button>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-3">
                  <div className="form-group">
                    <label>از تاریخ</label>
                    <input
                      type="date"
                      className="form-control"
                      value={startDate}
                      onChange={handleStartDateChange}
                      max={endDate}
                    />
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="form-group">
                    <label>تا تاریخ</label>
                    <input
                      type="date"
                      className="form-control"
                      value={endDate}
                      onChange={handleEndDateChange}
                      min={startDate}
                    />
                  </div>
                </div>
                <div className="col-md-6 d-flex align-items-end">
                  <div className="form-group mb-0">
                    <small className="text-muted">
                      {loading
                        ? "در حال بارگذاری گزارشات..."
                        : "تاریخ را انتخاب کنید تا گزارشات فیلتر شوند"}
                    </small>
                  </div>
                </div>
              </div>
              <div
                className="table-responsive"
                style={{ maxWidth: "100%", overflowX: "auto" }}
              >
                <table
                  className="table table-bordered table-striped mt-4"
                  style={{ fontSize: "0.95rem" }}
                >
                  <thead>
                    <tr>
                      <th>تاریخ</th>
                      <th>کل عواید</th>
                      <th>تعداد رکوردها</th>
                      <th>توزیع بر اساس نوع موتر</th>
                      <th>وضعیت</th>
                    </tr>
                  </thead>
                  <tbody>
                    {generalReportsData && generalReportsData.length > 0 ? (
                      generalReportsData.map((dayData, index) => (
                        <tr key={index}>
                          <td>{dayData.date || "N/A"}</td>
                          <td>{formatCurrency(dayData.total_income || 0)}</td>
                          <td>{dayData.total_records || 0}</td>
                          <td>
                            {Object.entries(dayData.car_types || {}).map(
                              ([carType, amount], idx) => (
                                <div key={idx} className="mb-1">
                                  <small>
                                    {carType}: {formatCurrency(amount)}
                                  </small>
                                </div>
                              )
                            )}
                          </td>
                          <td>
                            <Badge variant="success">فعال</Badge>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="text-center">
                          {loading
                            ? "در حال بارگذاری..."
                            : startDate || endDate
                            ? "هیچ داده‌ای برای تاریخ انتخاب شده یافت نشد"
                            : "هیچ داده‌ای موجود نیست"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Summary Statistics */}
              {generalReportsData && generalReportsData.length > 0 && (
                <div className="row mt-4">
                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="card-title mb-0">آمار کلی</h6>
                      </div>
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-6">
                            <div className="text-center">
                              <h4 className="text-primary">
                                {generalReportsData.reduce(
                                  (sum, day) => sum + day.total_records,
                                  0
                                )}
                              </h4>
                              <p className="text-muted">کل رکوردها</p>
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="text-center">
                              <h4 className="text-success">
                                {formatCurrency(
                                  generalReportsData.reduce(
                                    (sum, day) => sum + day.total_income,
                                    0
                                  )
                                )}
                              </h4>
                              <p className="text-muted">کل عواید</p>
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="text-center">
                              <h4 className="text-info">
                                {generalReportsData.length}
                              </h4>
                              <p className="text-muted">عواید فعال</p>
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div className="text-center">
                              <h4 className="text-warning">
                                {
                                  generalReportsData.filter(
                                    (day) => day.total_income > 0
                                  ).length
                                }
                              </h4>
                              <p className="text-muted">تایید شده</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="card">
                      <div className="card-header">
                        <h6 className="card-title mb-0">
                          توزیع عواید بر اساس تاریخ
                        </h6>
                      </div>
                      <div className="card-body">
                        <div style={{ height: "320px" }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={generalReportsData.map((day) => ({
                                  name:
                                    day.date.length > 10
                                      ? day.date.slice(5)
                                      : day.date,
                                  value: day.total_income,
                                }))}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={120}
                                fill="#8884d8"
                                dataKey="value"
                              >
                                {[
                                  ...COLORS,
                                  "#00B8A9",
                                  "#F6416C",
                                  "#FFDE7D",
                                  "#43A047",
                                  "#FF9800",
                                  "#8E24AA",
                                  "#3949AB",
                                  "#00897B",
                                  "#D84315",
                                ].map((color, index) => (
                                  <Cell key={`cell-${index}`} fill={color} />
                                ))}
                              </Pie>
                              <Tooltip
                                formatter={(value) => formatCurrency(value)}
                              />
                              <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div
        className="d-flex flex-wrap justify-content-center mt-3"
        style={{ gap: "16px" }}
      >
        {generalReportsData.map((day, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: "0.95rem",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: 16,
                height: 16,
                background: [
                  ...COLORS,
                  "#00B8A9",
                  "#F6416C",
                  "#FFDE7D",
                  "#43A047",
                  "#FF9800",
                  "#8E24AA",
                  "#3949AB",
                  "#00897B",
                  "#D84315",
                ][idx % 15],
                borderRadius: 4,
                marginLeft: 6,
              }}
            ></span>
            <span>{day.date.length > 10 ? day.date.slice(5) : day.date}:</span>
            <span style={{ marginRight: 4 }}>
              {formatCurrency(day.total_income)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  const renderInspectionReports = () => (
    <div className="container mt-4">
      <div className="row m-2" style={{ rowGap: "8px" }}>
        <div className="col-md-3">
          <label>جدول</label>
          <select
            className="form-control form-select"
            value={selectedTable}
            onChange={(e) => setSelectedTable(e.target.value)}
            disabled={loadingFilters}
          >
            {loadingFilters ? (
              <option>در حال بارگذاری...</option>
            ) : (
              availableTables.map((table) => (
                <option key={table.value} value={table.value}>
                  {table.label}
                </option>
              ))
            )}
          </select>
        </div>
        <div className="col-md-3">
          <label>کاربر</label>
          <select
            className="form-control form-select"
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            disabled={loadingFilters}
          >
            {loadingFilters ? (
              <option>در حال بارگذاری...</option>
            ) : (
              availableUsers.map((user) => (
                <option key={user.value} value={user.value}>
                  {user.label}
                </option>
              ))
            )}
          </select>
        </div>
        <div className="col-md-3">
          <label>آغاز تاریخ راپور</label>
          <input
            type="date"
            className="form-control"
            value={inspectionStartDate}
            onChange={handleInspectionStartDateChange}
            max={inspectionEndDate}
          />
        </div>
        <div className="col-md-3">
          <label>ختم تاریخ راپور</label>
          <input
            type="date"
            className="form-control"
            value={inspectionEndDate}
            onChange={handleInspectionEndDateChange}
            min={inspectionStartDate}
          />
        </div>
        <div className="col-md-4">
          <label></label>
          <br />
          <div className="d-flex gap-2">
            <Button
              className="btn btn-success d-flex align-items-center"
              type="button"
              onClick={loadInspectionReports}
              disabled={loading || loadingFilters}
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                style={{ marginLeft: 6 }}
              />
              <span>ارزیابی</span>
            </Button>
            {loadingFilters && (
              <div className="d-flex align-items-center text-muted">
                <RefreshCw
                  className="w-4 h-4 animate-spin"
                  style={{ marginLeft: 6 }}
                />
                <span className="ms-2">بارگذاری فیلترها...</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="row m-2">
        <div
          className="table-responsive"
          style={{ maxWidth: "100%", overflowX: "auto" }}
        >
          <table
            className="table table-active table-striped-columns table-bordered"
            style={{ fontSize: "0.95rem" }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    backgroundColor: "#0d6efd",
                    color: "white",
                    padding: "5px",
                  }}
                >
                  اسم کاربر
                </th>
                <th
                  style={{
                    backgroundColor: "#0d6efd",
                    color: "white",
                    padding: "5px",
                  }}
                >
                  نام جدول
                </th>
                <th
                  style={{
                    backgroundColor: "#0d6efd",
                    color: "white",
                    padding: "5px",
                  }}
                >
                  نوعیت عملیه
                </th>
                <th
                  style={{
                    backgroundColor: "#0d6efd",
                    color: "white",
                    padding: "5px",
                  }}
                >
                  تعداد انواع
                </th>
                <th
                  style={{
                    backgroundColor: "#0d6efd",
                    color: "white",
                    padding: "5px",
                  }}
                >
                  حالت جدید ریکارد
                </th>
                <th
                  style={{
                    backgroundColor: "#0d6efd",
                    color: "white",
                    padding: "5px",
                  }}
                >
                  تاریخ و تایم
                </th>
                <th
                  style={{
                    backgroundColor: "#0d6efd",
                    color: "white",
                    padding: "5px",
                  }}
                >
                  #
                </th>
              </tr>
            </thead>
            <tbody>
              {getPaginatedInspectionData().map((log, index) => (
                <tr key={index}>
                  <td>{log.user_name || "N/A"}</td>
                  <td>{log.table_name || "N/A"}</td>
                  <td>{log.action_type || "N/A"}</td>
                  <td>{log.old_record || "N/A"}</td>
                  <td>{log.new_record || "N/A"}</td>
                  <td>{formatDate(log.created_at)}</td>
                  <td>{log.id || index + 1}</td>
                </tr>
              ))}
              {getPaginatedInspectionData().length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center">
                    {loading ? (
                      <div className="d-flex align-items-center justify-content-center">
                        <RefreshCw className="w-4 h-4 animate-spin me-2" />
                        <span>در حال بارگذاری...</span>
                      </div>
                    ) : (
                      <div className="text-muted">
                        <FileText className="w-4 h-4 mb-2" />
                        <br />
                        هیچ داده‌ای موجود نیست
                        <br />
                        <small>
                          لطفاً فیلترها را بررسی کنید یا دوباره تلاش کنید
                        </small>
                      </div>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <Pagination
          currentPage={inspectionCurrentPage}
          totalPages={inspectionTotalPages}
          onPageChange={handleInspectionPageChange}
          totalRecords={inspectionTotalRecords}
          pageSize={inspectionPageSize}
        />
      </div>
    </div>
  );

  // Client-side pagination for inspection reports
  const getPaginatedInspectionData = () => {
    const startIndex = (inspectionCurrentPage - 1) * inspectionPageSize;
    const endIndex = startIndex + inspectionPageSize;
    const paginatedData = inspectionAllData.slice(startIndex, endIndex);

    console.log("Pagination Slice Debug:", {
      currentPage: inspectionCurrentPage,
      startIndex,
      endIndex,
      totalDataLength: inspectionAllData.length,
      paginatedDataLength: paginatedData.length,
      data: paginatedData,
    });

    return paginatedData;
  };

  // Handle page change for inspection reports
  const handleInspectionPageChange = (newPage) => {
    setInspectionCurrentPage(newPage);
  };

  // Update activeReport when external prop changes
  useEffect(() => {
    if (externalActiveReport && externalActiveReport !== activeReport) {
      setActiveReport(externalActiveReport);
    }
  }, [externalActiveReport]);

  // Load employee performance data when component mounts and activeReport is employee-performance
  useEffect(() => {
    if (activeReport === "employee-performance" && !dataLoaded) {
      loadEmployeePerformanceData();
    }
  }, [activeReport, dataLoaded]);

  // Update external state when internal state changes
  const handleReportChange = (newReport) => {
    setActiveReport(newReport);
    if (setExternalActiveReport) {
      setExternalActiveReport(newReport);
    }
  };

  /**
   * Render content based on active report
   */
  const renderContent = () => {
    if (activeReport === "revenue") {
      return renderGeneralReports();
    } else if (activeReport === "inspection") {
      return renderInspectionReports();
    } else {
      // Default case: show daily report tabs and content
      return (
        <div>
          {renderDailyReportTabs()}
          {activeReport === "parking-status" && renderParkingStatusReport()}
          {activeReport === "car-types" && renderCarTypesReport()}
          {activeReport === "employee-performance" &&
            renderEmployeePerformanceReport()}
          {activeReport === "daily-revenue" && renderDailyRevenueReport()}
          {activeReport === "current-parking" && renderCurrentParkingStatus()}
          {activeReport === "all-car-details" && renderAllCarDetails()}
          {activeReport === "user-records" && renderUserRecords()}
          {activeReport === "user-logs" && renderUserLogs()}
          {activeReport === "record-analysis" && renderRecordAnalysis()}
          {activeReport === "detailed-reports" && renderDetailedReports()}
        </div>
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-100">
        <div className="animate-spin rounded-full h-20 w-20 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div
      style={{ minHeight: "100vh", background: "#f4f6fa", padding: "32px 0" }}
    >
      <div style={{ width: "100%", margin: "0 auto", padding: "0 32px" }}>
        <div className="row m-0">
          <div className="col-12 d-flex justify-content-between align-items-center">
            <div style={{ position: "relative" }}>
              <Button
                className="btn btn-primary m-1"
                title="بارگذاری مجدد"
                onClick={refreshData}
              >
                <RefreshCw className={loading ? "animate-spin" : ""} />
              </Button>

              {/* Network Status Indicator */}
              {networkStatus !== "connected" && (
                <div
                  className={`badge ${
                    networkStatus === "retrying" ? "bg-warning" : "bg-danger"
                  } ms-2`}
                  style={{ fontSize: "12px" }}
                >
                  {networkStatus === "retrying" ? "تلاش مجدد..." : "خطای شبکه"}
                </div>
              )}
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
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Reports;
