// Debug script for React app API calls
console.log('🔧 React App Debug Script Loaded');

// Test the exact same API call that your React app makes
async function testReactAppAPI() {
  console.log('🔍 Testing React App API call...');
  
  // Get the token that your React app uses
  const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
  console.log('🔑 Token found:', token ? 'Yes' : 'No');
  if (token) {
    console.log('🔑 Token preview:', token.substring(0, 20) + '...');
  }
  
  try {
    const response = await fetch('http://192.168.1.26:8000/api/report/get-all-car-details', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({})
    });
    
    console.log('📡 Response status:', response.status);
    console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));
    
    const data = await response.json();
    console.log('📊 Response data:', data);
    
    return data;
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Test with different parameters
async function testWithParams() {
  console.log('🔍 Testing with different parameters...');
  
  const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
  
  const testParams = [
    {},
    { start_date: '2025-01-01', end_date: '2025-12-31' },
    { period: 'week' },
    { period: 'month' },
    { page: 1, per_page: 10 }
  ];
  
  for (const params of testParams) {
    console.log(`🔍 Testing with params:`, params);
    
    try {
      const response = await fetch('http://192.168.1.26:8000/api/report/get-all-car-details', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(params)
      });
      
      const data = await response.json();
      console.log(`📊 Response for params ${JSON.stringify(params)}:`, data);
    } catch (error) {
      console.error(`❌ Error for params ${JSON.stringify(params)}:`, error);
    }
  }
}

// Test user session
function checkUserSession() {
  console.log('👤 Checking user session...');
  
  const userData = localStorage.getItem('user_data') || localStorage.getItem('user');
  console.log('👤 User data from localStorage:', userData ? JSON.parse(userData) : 'None');
  
  const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
  console.log('🔑 Token from localStorage:', token ? 'Present' : 'None');
  
  // Check if we're in the React app context
  if (window.apiService) {
    console.log('🔧 apiService found in window');
  } else {
    console.log('❌ apiService not found in window');
  }
}

// Test the exact same call as your Reports component
async function testReportsComponent() {
  console.log('🔍 Testing Reports component API call...');
  
  // This simulates what your Reports component does
  const { getParkingReports, getRevenueAnalytics, getCarTypeStats, getHourlyStats } = window.useReports || {};
  
  if (!getParkingReports) {
    console.log('❌ useReports hook not available');
    return;
  }
  
  try {
    const reportsData = await getParkingReports({ period: 'week' });
    console.log('📊 Reports data:', reportsData);
  } catch (error) {
    console.error('❌ Error getting reports:', error);
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting comprehensive React app debug...\n');
  
  checkUserSession();
  console.log('');
  
  await testReactAppAPI();
  console.log('');
  
  await testWithParams();
  console.log('');
  
  await testReportsComponent();
  console.log('');
  
  console.log('✅ All tests completed!');
}

// Export for use in browser console
window.debugReactApp = {
  testReactAppAPI,
  testWithParams,
  checkUserSession,
  testReportsComponent,
  runAllTests
};

// Auto-run if in browser
if (typeof window !== 'undefined') {
  console.log('🔧 React App Debug script loaded. Run window.debugReactApp.runAllTests() to test.');
} 