import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import apiService from '../../services/apiService';
import { useCarTypes } from '../../hooks/useCarTypes';

const ReportsManagement = () => {
  const [dateRange, setDateRange] = useState({
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);
  // Report data states
  const [dailyData, setDailyData] = useState({ details: [] });
  const [realTimeCars, setRealTimeCars] = useState([]);
  const { carTypes, loading: carTypesLoading } = useCarTypes();
  const [carTypeFilter, setCarTypeFilter] = useState('');

  // Load daily report data
  const loadDailyData = async () => {
    setLoading(true);
    try {
      const [reportData, carDetails] = await Promise.all([
        apiService.getReport({
          start_date: dateRange.start_date,
          end_date: dateRange.end_date
        }),
        apiService.getAllCarDetails({
          start_date: dateRange.start_date,
          end_date: dateRange.end_date
        })
      ]);
      setDailyData(reportData.details || []);
      setRealTimeCars(carDetails.data || []);
    } catch (error) {
      console.error('Error loading daily data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDailyData();
  }, [dateRange]);

  const exportToCSV = (data, filename) => {
    if (!data || data.length === 0) {
      alert('No data to export');
      return;
    }
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${row[header]}"`).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}_${dateRange.start_date}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Filtered cars for daily tab
  const filteredCars = carTypeFilter
    ? realTimeCars.filter(car => car.car_type === carTypeFilter)
    : realTimeCars;

  // Compute unique car types from realTimeCars for the filter
  const uniqueCarTypes = Array.from(new Set(realTimeCars.map(car => car.car_type))).filter(Boolean);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">مدیریت گزارشات</h1>
        <div className="flex gap-4">
          <input
            type="date"
            value={dateRange.start_date}
            onChange={(e) => setDateRange(prev => ({ ...prev, start_date: e.target.value }))}
            className="px-3 py-2 border rounded-md"
          />
          <span className="self-center">to</span>
          <input
            type="date"
            value={dateRange.end_date}
            onChange={(e) => setDateRange(prev => ({ ...prev, end_date: e.target.value }))}
            className="px-3 py-2 border rounded-md"
          />
        </div>
      </div>
      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading data...</span>
        </div>
      )}
      {/* Daily Reports Only */}
      {!loading && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <label htmlFor="carTypeFilter" style={{ fontWeight: 500, fontSize: 16, marginLeft: 8 }}>نوع موتر:</label>
                <select
                  id="carTypeFilter"
                  value={carTypeFilter}
                  onChange={e => setCarTypeFilter(e.target.value)}
                  style={{ padding: '6px 12px', border: '1px solid #ced4da', borderRadius: 4, fontSize: 15 }}
                >
                  <option value="">همه</option>
                  {uniqueCarTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <Button onClick={() => exportToCSV(filteredCars, 'real_time_cars')}>
                خروجی به اکسل
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 px-4 py-2 text-right font-semibold">کد</th>
                      <th className="border border-gray-300 px-4 py-2 text-right font-semibold">شماره پلیت</th>
                      <th className="border border-gray-300 px-4 py-2 text-right font-semibold">نوع موتر</th>
                      <th className="border border-gray-300 px-4 py-2 text-right font-semibold">زمان ورود</th>
                      <th className="border border-gray-300 px-4 py-2 text-right font-semibold">وضعیت</th>
                      <th className="border border-gray-300 px-4 py-2 text-right font-semibold">ثبت کننده</th>
                      <th className="border border-gray-300 px-4 py-2 text-right font-semibold">فیس</th>
                      <th className="border border-gray-300 px-4 py-2 text-right font-semibold">ملاحظه</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCars.map((car, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="border border-gray-300 px-4 py-2 font-mono text-sm text-right">{car.code}</td>
                        <td className="border border-gray-300 px-4 py-2 text-right">{car.plate_number}</td>
                        <td className="border border-gray-300 px-4 py-2 text-right">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                            {car.car_type}
                          </span>
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-sm text-right">
                          {new Date(car.created_at).toLocaleString()}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-right">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            car.status === '1' ? 'bg-green-100 text-green-800' : 
                            car.status === '2' ? 'bg-blue-100 text-blue-800' : 
                            'bg-red-100 text-red-800'
                          }`}>
                            {car.status === '1' ? 'In' : car.status === '2' ? 'Out' : 'Rejected'}
                          </span>
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-sm text-right">{car.created_by}</td>
                        <td className="border border-gray-300 px-4 py-2 font-medium text-right">
                          ${parseFloat(car.fee || 0).toFixed(2)}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-sm max-w-xs truncate text-right">
                          {car.in_remark || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ReportsManagement; 