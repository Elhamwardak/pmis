// Test script to verify Reports component fix
console.log('🔧 Testing Reports component fix...');

// Simulate the exact API call that the Reports component makes
async function testReportsAPI() {
  console.log('🔍 Testing Reports API call...');
  
  const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
  console.log('🔑 Token found:', token ? 'Yes' : 'No');
  
  if (!token) {
    console.log('❌ No token found - please log in first');
    return;
  }
  
  try {
    // Test the exact same call as getParkingReports
    const response = await fetch('http://192.168.1.26:8000/api/report/get-all-car-details', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ period: 'week' })
    });
    
    console.log('📡 Response status:', response.status);
    
    const data = await response.json();
    console.log('📊 Response data:', data);
    
    if (data.success && data.data && data.data.length > 0) {
      console.log('✅ SUCCESS: Data found!');
      console.log(`📊 Found ${data.data.length} records`);
      console.log('📄 First record:', data.data[0]);
    } else {
      console.log('❌ No data found in response');
    }
    
    return data;
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Test with different periods
async function testDifferentPeriods() {
  console.log('🔍 Testing different periods...');
  
  const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
  const periods = ['day', 'week', 'month', 'year'];
  
  for (const period of periods) {
    console.log(`🔍 Testing period: ${period}`);
    
    try {
      const response = await fetch('http://192.168.1.26:8000/api/report/get-all-car-details', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ period })
      });
      
      const data = await response.json();
      console.log(`📊 Period ${period}: ${data.data ? data.data.length : 0} records`);
    } catch (error) {
      console.error(`❌ Error for period ${period}:`, error);
    }
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Starting Reports fix tests...\n');
  
  await testReportsAPI();
  console.log('');
  
  await testDifferentPeriods();
  console.log('');
  
  console.log('✅ Tests completed!');
}

// Export for use in browser console
window.testReportsFix = {
  testReportsAPI,
  testDifferentPeriods,
  runTests
};

// Auto-run if in browser
if (typeof window !== 'undefined') {
  console.log('🔧 Reports fix test script loaded. Run window.testReportsFix.runTests() to test.');
} 