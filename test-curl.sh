#!/bin/bash

# Test script for API authentication
API_BASE_URL="http://192.168.1.26:8000/api"

echo "🔍 Testing API authentication with curl..."

# Test 1: Without authentication (like your current curl)
echo "❌ Testing WITHOUT authentication:"
curl -X POST \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{}' \
  "${API_BASE_URL}/report/get-all-car-details"

echo -e "\n\n"

# Test 2: With authentication (you need to replace YOUR_TOKEN_HERE with actual token)
echo "✅ Testing WITH authentication:"
echo "⚠️  Replace YOUR_TOKEN_HERE with your actual JWT token from the browser"

# Get token from browser localStorage and paste it here
TOKEN="YOUR_TOKEN_HERE"

if [ "$TOKEN" = "YOUR_TOKEN_HERE" ]; then
    echo "❌ Please replace YOUR_TOKEN_HERE with your actual token"
    echo "💡 To get your token:"
    echo "   1. Open browser DevTools (F12)"
    echo "   2. Go to Application/Storage tab"
    echo "   3. Find localStorage"
    echo "   4. Look for 'auth_token' or 'token' key"
    echo "   5. Copy the value and replace YOUR_TOKEN_HERE"
else
    curl -X POST \
      -H "Content-Type: application/json" \
      -H "Accept: application/json" \
      -H "Authorization: Bearer ${TOKEN}" \
      -d '{}' \
      "${API_BASE_URL}/report/get-all-car-details"
fi

echo -e "\n\n"

# Test 3: Login first, then get data
echo "🔐 Testing with login flow:"
echo "Enter your credentials:"
read -p "Email: " EMAIL
read -s -p "Password: " PASSWORD
echo

# Login to get token
echo "🔑 Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{\"email\":\"${EMAIL}\",\"password\":\"${PASSWORD}\"}" \
  "${API_BASE_URL}/user/login")

echo "Login response: $LOGIN_RESPONSE"

# Extract token from login response (assuming it's in response.data.token)
TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -n "$TOKEN" ]; then
    echo "✅ Got token: ${TOKEN:0:20}..."
    
    echo "📊 Getting car details with token:"
    curl -X POST \
      -H "Content-Type: application/json" \
      -H "Accept: application/json" \
      -H "Authorization: Bearer ${TOKEN}" \
      -d '{}' \
      "${API_BASE_URL}/report/get-all-car-details"
else
    echo "❌ Failed to get token from login response"
fi

echo -e "\n\n✅ Tests completed!" 