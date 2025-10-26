#!/usr/bin/env node

/**
 * Amazon Clone API Test Script
 * 
 * This script tests all API endpoints to ensure they're working correctly.
 * Run with: node test-api.js
 */

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5000';
const TEST_USER = {
  email: 'admin@amazonclone.com',
  password: 'admin123'
};

// Test results
let testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  errors: []
};

// Helper function to make requests
async function makeRequest(method, endpoint, data = null, token = null) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status || 500
    };
  }
}

// Test function
async function runTest(testName, testFunction) {
  testResults.total++;
  console.log(`\n🧪 Testing: ${testName}`);
  
  try {
    await testFunction();
    testResults.passed++;
    console.log(`✅ ${testName} - PASSED`);
  } catch (error) {
    testResults.failed++;
    testResults.errors.push({ test: testName, error: error.message });
    console.log(`❌ ${testName} - FAILED: ${error.message}`);
  }
}

// Individual test functions
async function testHealthCheck() {
  const result = await makeRequest('GET', '/api/health');
  if (!result.success || result.status !== 200) {
    throw new Error('Health check failed');
  }
  console.log('   Server is healthy');
}

async function testUserRegistration() {
  const userData = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123'
  };
  
  const result = await makeRequest('POST', '/api/auth/register', userData);
  if (!result.success || result.status !== 201) {
    throw new Error('User registration failed');
  }
  console.log('   User registered successfully');
}

async function testUserLogin() {
  const result = await makeRequest('POST', '/api/auth/login', TEST_USER);
  if (!result.success || result.status !== 200) {
    throw new Error('User login failed');
  }
  
  // Store token for other tests
  global.authToken = result.data.token;
  global.userId = result.data.user.id;
  console.log('   User logged in successfully');
}

async function testGetCurrentUser() {
  const result = await makeRequest('GET', '/api/auth/me', null, global.authToken);
  if (!result.success || result.status !== 200) {
    throw new Error('Get current user failed');
  }
  console.log('   Current user retrieved successfully');
}

async function testGetCategories() {
  const result = await makeRequest('GET', '/api/categories');
  if (!result.success || result.status !== 200) {
    throw new Error('Get categories failed');
  }
  console.log(`   Found ${result.data.categories.length} categories`);
}

async function testGetProducts() {
  const result = await makeRequest('GET', '/api/products?page=1&limit=5');
  if (!result.success || result.status !== 200) {
    throw new Error('Get products failed');
  }
  console.log(`   Found ${result.data.products.length} products`);
}

async function testGetFeaturedProducts() {
  const result = await makeRequest('GET', '/api/products/featured');
  if (!result.success || result.status !== 200) {
    throw new Error('Get featured products failed');
  }
  console.log(`   Found ${result.data.products.length} featured products`);
}

async function testGetSingleProduct() {
  const result = await makeRequest('GET', '/api/products/1');
  if (!result.success || result.status !== 200) {
    throw new Error('Get single product failed');
  }
  console.log(`   Product: ${result.data.product.name}`);
}

async function testSearchProducts() {
  const result = await makeRequest('GET', '/api/products?q=iPhone&category=1');
  if (!result.success || result.status !== 200) {
    throw new Error('Search products failed');
  }
  console.log(`   Search returned ${result.data.products.length} results`);
}

async function testGetCart() {
  const result = await makeRequest('GET', '/api/cart', null, global.authToken);
  if (!result.success || result.status !== 200) {
    throw new Error('Get cart failed');
  }
  console.log(`   Cart has ${result.data.cartItems.length} items`);
}

async function testAddToCart() {
  const cartData = {
    productId: 1,
    quantity: 2
  };
  
  const result = await makeRequest('POST', '/api/cart', cartData, global.authToken);
  if (!result.success || result.status !== 201) {
    throw new Error('Add to cart failed');
  }
  console.log('   Item added to cart successfully');
}

async function testGetWishlist() {
  const result = await makeRequest('GET', '/api/wishlist', null, global.authToken);
  if (!result.success || result.status !== 200) {
    throw new Error('Get wishlist failed');
  }
  console.log(`   Wishlist has ${result.data.wishlistItems.length} items`);
}

async function testAddToWishlist() {
  const wishlistData = {
    productId: 2
  };
  
  const result = await makeRequest('POST', '/api/wishlist', wishlistData, global.authToken);
  if (!result.success || result.status !== 201) {
    throw new Error('Add to wishlist failed');
  }
  console.log('   Item added to wishlist successfully');
}

async function testGetOrders() {
  const result = await makeRequest('GET', '/api/orders?page=1&limit=5', null, global.authToken);
  if (!result.success || result.status !== 200) {
    throw new Error('Get orders failed');
  }
  console.log(`   Found ${result.data.orders.length} orders`);
}

async function testCreateOrder() {
  const orderData = {
    items: [
      { productId: 1, quantity: 1 },
      { productId: 2, quantity: 1 }
    ],
    shippingAddress: {
      street: '123 Test St',
      city: 'Test City',
      state: 'TS',
      zipCode: '12345',
      country: 'USA'
    },
    paymentMethod: 'card',
    notes: 'Test order'
  };
  
  const result = await makeRequest('POST', '/api/orders', orderData, global.authToken);
  if (!result.success || result.status !== 201) {
    throw new Error('Create order failed');
  }
  global.orderId = result.data.order.id;
  console.log(`   Order created with ID: ${global.orderId}`);
}

async function testGetReviews() {
  const result = await makeRequest('GET', '/api/reviews?page=1&limit=5');
  if (!result.success || result.status !== 200) {
    throw new Error('Get reviews failed');
  }
  console.log(`   Found ${result.data.reviews.length} reviews`);
}

async function testGetProductReviews() {
  const result = await makeRequest('GET', '/api/reviews/product/1?page=1&limit=5');
  if (!result.success || result.status !== 200) {
    throw new Error('Get product reviews failed');
  }
  console.log(`   Found ${result.data.reviews.length} product reviews`);
}

async function testCreateReview() {
  const reviewData = {
    productId: 1,
    rating: 5,
    title: 'Excellent Product!',
    comment: 'This is a test review. Great product!'
  };
  
  const result = await makeRequest('POST', '/api/reviews', reviewData, global.authToken);
  if (!result.success || result.status !== 201) {
    throw new Error('Create review failed');
  }
  console.log('   Review created successfully');
}

async function testGetPaymentMethods() {
  const result = await makeRequest('GET', '/api/payments/methods');
  if (!result.success || result.status !== 200) {
    throw new Error('Get payment methods failed');
  }
  console.log(`   Found ${result.data.methods.length} payment methods`);
}

async function testCreatePaymentIntent() {
  const paymentData = {
    amount: 199.99,
    currency: 'usd',
    orderId: global.orderId || 1
  };
  
  const result = await makeRequest('POST', '/api/payments/create-payment-intent', paymentData, global.authToken);
  if (!result.success || result.status !== 200) {
    throw new Error('Create payment intent failed');
  }
  console.log('   Payment intent created successfully');
}

async function testGetUsers() {
  const result = await makeRequest('GET', '/api/users?page=1&limit=5', null, global.authToken);
  if (!result.success || result.status !== 200) {
    throw new Error('Get users failed');
  }
  console.log(`   Found ${result.data.users.length} users`);
}

async function testGetOrderStats() {
  const result = await makeRequest('GET', '/api/orders/stats/summary', null, global.authToken);
  if (!result.success || result.status !== 200) {
    throw new Error('Get order stats failed');
  }
  console.log('   Order statistics retrieved successfully');
}

// Main test runner
async function runAllTests() {
  console.log('🚀 Starting Amazon Clone API Tests');
  console.log('=====================================');
  
  // Basic connectivity tests
  await runTest('Health Check', testHealthCheck);
  
  // Authentication tests
  await runTest('User Registration', testUserRegistration);
  await runTest('User Login', testUserLogin);
  await runTest('Get Current User', testGetCurrentUser);
  
  // Public endpoint tests
  await runTest('Get Categories', testGetCategories);
  await runTest('Get Products', testGetProducts);
  await runTest('Get Featured Products', testGetFeaturedProducts);
  await runTest('Get Single Product', testGetSingleProduct);
  await runTest('Search Products', testSearchProducts);
  
  // Cart and wishlist tests
  await runTest('Get Cart', testGetCart);
  await runTest('Add to Cart', testAddToCart);
  await runTest('Get Wishlist', testGetWishlist);
  await runTest('Add to Wishlist', testAddToWishlist);
  
  // Order tests
  await runTest('Get Orders', testGetOrders);
  await runTest('Create Order', testCreateOrder);
  
  // Review tests
  await runTest('Get Reviews', testGetReviews);
  await runTest('Get Product Reviews', testGetProductReviews);
  await runTest('Create Review', testCreateReview);
  
  // Payment tests
  await runTest('Get Payment Methods', testGetPaymentMethods);
  await runTest('Create Payment Intent', testCreatePaymentIntent);
  
  // Admin tests
  await runTest('Get Users', testGetUsers);
  await runTest('Get Order Stats', testGetOrderStats);
  
  // Print results
  console.log('\n📊 Test Results');
  console.log('================');
  console.log(`Total Tests: ${testResults.total}`);
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);
  
  if (testResults.errors.length > 0) {
    console.log('\n❌ Failed Tests:');
    testResults.errors.forEach(error => {
      console.log(`   - ${error.test}: ${error.error}`);
    });
  }
  
  if (testResults.failed === 0) {
    console.log('\n🎉 All tests passed! Your API is working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the server logs and configuration.');
  }
}

// Error handling
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
  process.exit(1);
});

// Run tests
runAllTests().catch(error => {
  console.error('Test runner error:', error);
  process.exit(1);
});
