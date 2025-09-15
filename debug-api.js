// Debug script to test API authentication
const API_BASE_URL = 'http://192.168.1.26:8000/api';

// Test 1: Without authentication (like curl)
async function testWithoutAuth() {
  console.log('🔍 Testing WITHOUT authentication...');
  
  try {
    const response = await fetch(`${API_BASE_URL}/report/get-all-car-details`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({})
    });
    
    const data = await response.json();
    console.log('❌ Response WITHOUT auth:', data);
    return data;
  } catch (error) {
    console.error('❌ Error without auth:', error);
  }
}

// Test 2: With authentication (like React app)
async function testWithAuth() {
  console.log('🔍 Testing WITH authentication...');
  
  // Get token from localStorage (if running in browser)
  const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
  
  if (!token) {
    console.log('❌ No token found in localStorage');
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/report/get-all-car-details`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({})
    });
    
    const data = await response.json();
    console.log('✅ Response WITH auth:', data);
    return data;
  } catch (error) {
    console.error('❌ Error with auth:', error);
  }
}

// Test 3: Get current token
function getCurrentToken() {
  const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
  console.log('🔑 Current token:', token ? `${token.substring(0, 20)}...` : 'None');
  return token;
}

// Run tests
async function runTests() {
  console.log('🚀 Starting API authentication tests...\n');
  
  getCurrentToken();
  console.log('');
  
  await testWithoutAuth();
  console.log('');
  
  await testWithAuth();
  console.log('');
  
  console.log('✅ Tests completed!');
}

// Export for use in browser console
window.debugAPI = {
  testWithoutAuth,
  testWithAuth,
  getCurrentToken,
  runTests
};

// Auto-run if in browser
if (typeof window !== 'undefined') {
  console.log('🔧 Debug script loaded. Run window.debugAPI.runTests() to test API calls.');
} 