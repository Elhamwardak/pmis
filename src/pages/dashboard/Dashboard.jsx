import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useReports } from '../../hooks/useReports';
import { useUsers } from '../../hooks/useUsers';
import { useCarTypes } from '../../hooks/useCarTypes';
import { useFees } from '../../hooks/useFees';
import { useNotifications } from '../../hooks/useNotifications';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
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
  Cell
} from 'recharts';
import { 
  Download, 
  Calendar, 
  TrendingUp, 
  Car, 
  DollarSign,
  Users,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const Dashboard = () => {
  const { user, hasPermission } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalParking: 0,
    activeParking: 0,
    completedParking: 0,
    totalIncome: 0,
    todayIncome: 0,
    monthlyIncome: 0,
    totalUsers: 0,
    totalCarTypes: 0,
    totalFees: 0,
    notifications: 0
  });

  // API hooks
  const { 
    getTotalParkingStatusTrue, 
    getTotalParkingStatusFalse,
    getParkingStatusByCarTypeTrue,
    getParkingStatusByCarTypeFalse,
    getUserWorkStatusInShift,
    getUserWorkStatusOutShift,
    getParkingStatus,
    getUserAllRecords,
    getDailyIncomeByUser,
    getReport,
    getUserLog,
    getRecordAnalysis
  } = useReports();

  const { getAllUsers } = useUsers();
  const { getAllCarTypes } = useCarTypes();
  const { getAllFees } = useFees();
  const { getNotificationCount } = useNotifications();

  useEffect(() => {
    loadDashboardData();
  }, []);

  /**
   * Load all dashboard data
   */
  const loadDashboardData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Load all data in parallel
      const [
        parkingStatusTrue,
        parkingStatusFalse,
        carTypeStatsTrue,
        carTypeStatsFalse,
        userWorkInShift,
        userWorkOutShift,
        parkingStatus,
        users,
        carTypes,
        fees,
        notificationCount
      ] = await Promise.all([
        getTotalParkingStatusTrue(),
        getTotalParkingStatusFalse(),
        getParkingStatusByCarTypeTrue(),
        getParkingStatusByCarTypeFalse(),
        getUserWorkStatusInShift(),
        getUserWorkStatusOutShift(),
        getParkingStatus(),
        getAllUsers(),
        getAllCarTypes(),
        getAllFees(),
        getNotificationCount()
      ]);

      // Calculate stats
      const parkingTrue = parkingStatusTrue?.data || {};
      const parkingFalse = parkingStatusFalse?.data || {};
      
      setStats({
        totalParking: (parkingTrue.totalCarIn || 0) + (parkingFalse.totalCarIn || 0),
        activeParking: parkingTrue.totalCarExsit || 0,
        completedParking: parkingTrue.totalCarOut || 0,
        totalIncome: 0, // Will be calculated from income data
        todayIncome: 0, // Will be calculated from income data
        monthlyIncome: 0, // Will be calculated from income data
        totalUsers: users?.length || 0,
        totalCarTypes: carTypes?.length || 0,
        totalFees: fees?.length || 0,
        notifications: notificationCount || 0
      });

    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError(err.message || 'خطا در بارگذاری اطلاعات داشبورد');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Format currency
   */
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fa-IR', {
      style: 'currency',
      currency: 'AFN'
    }).format(amount);
  };

  /**
   * Format number
   */
  const formatNumber = (number) => {
    return new Intl.NumberFormat('fa-IR').format(number);
  };

  /**
   * Get status badge
   */
  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <Badge variant="success" className="bg-green-100 text-green-800">فعال</Badge>;
      case 'inactive':
        return <Badge variant="destructive" className="bg-red-100 text-red-800">غیرفعال</Badge>;
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">در انتظار</Badge>;
      default:
        return <Badge variant="outline">نامشخص</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">خطا در بارگذاری</h3>
          <p className="text-gray-600">{error}</p>
          <Button onClick={loadDashboardData} className="mt-4">
            تلاش مجدد
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">داشبورد مدیریتی</h1>
        <div className="flex gap-2">
          <Button onClick={loadDashboardData} variant="outline">
            <Calendar className="w-4 h-4 mr-2" />
            بروزرسانی
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Car className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">کل پارکینگ</p>
                <p className="text-2xl font-bold">{formatNumber(stats.totalParking)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">پارکینگ فعال</p>
                <p className="text-2xl font-bold">{formatNumber(stats.activeParking)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">کل عواید</p>
                <p className="text-2xl font-bold">{formatCurrency(stats.totalIncome)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">کل کاربران</p>
                <p className="text-2xl font-bold">{formatNumber(stats.totalUsers)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">پارکینگ تکمیل شده</p>
                <p className="text-2xl font-bold">{formatNumber(stats.completedParking)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-indigo-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">انواع موتر</p>
                <p className="text-2xl font-bold">{formatNumber(stats.totalCarTypes)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <AlertCircle className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">اعلان‌ها</p>
                <p className="text-2xl font-bold">{formatNumber(stats.notifications)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>عملیات سریع</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex flex-col">
              <Car className="h-6 w-6 mb-2" />
              <span>مدیریت پارکینگ</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col">
              <Users className="h-6 w-6 mb-2" />
              <span>مدیریت کاربران</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col">
              <DollarSign className="h-6 w-6 mb-2" />
              <span>مدیریت عواید</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col">
              <TrendingUp className="h-6 w-6 mb-2" />
              <span>گزارشات</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard; 