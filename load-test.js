#!/usr/bin/env node

/**
 * Amazon Clone Load Testing Script
 * 
 * This script performs comprehensive load testing to determine system capacity
 * and identify bottlenecks in the Amazon Clone E-Commerce application.
 * 
 * Usage: node load-test.js
 */

const axios = require('axios');
const { performance } = require('perf_hooks');

// Configuration
const BASE_URL = 'http://localhost:5000';
const CONCURRENT_USERS = 50; // Number of concurrent users
const TEST_DURATION = 30000; // 30 seconds
const REQUESTS_PER_USER = 10; // Requests per user

// Test results
let testResults = {
  totalRequests: 0,
  successfulRequests: 0,
  failedRequests: 0,
  responseTimes: [],
  errors: [],
  startTime: 0,
  endTime: 0
};

// Helper function to make requests with timing
async function makeRequest(method, endpoint, data = null, token = null) {
  const startTime = performance.now();
  
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000 // 10 second timeout
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    const endTime = performance.now();
    const responseTime = endTime - startTime;
    
    return { 
      success: true, 
      data: response.data, 
      status: response.status,
      responseTime: responseTime
    };
  } catch (error) {
    const endTime = performance.now();
    const responseTime = endTime - startTime;
    
    return {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status || 500,
      responseTime: responseTime
    };
  }
}

// Simulate user behavior
async function simulateUser(userId) {
  const userResults = {
    requests: 0,
    successful: 0,
    failed: 0,
    responseTimes: []
  };

  try {
    // Login as user
    const loginData = {
      email: `user${userId}@example.com`,
      password: 'password123'
    };
    
    const loginResult = await makeRequest('POST', '/api/auth/login', loginData);
    if (!loginResult.success) {
      console.log(`User ${userId}: Login failed`);
      return userResults;
    }
    
    const token = loginResult.data.token;
    
    // Simulate user actions
    const actions = [
      () => makeRequest('GET', '/api/products?page=1&limit=10', null, token),
      () => makeRequest('GET', '/api/products/1', null, token),
      () => makeRequest('GET', '/api/cart', null, token),
      () => makeRequest('POST', '/api/cart', { productId: 1, quantity: 1 }, token),
      () => makeRequest('GET', '/api/wishlist', null, token),
      () => makeRequest('POST', '/api/wishlist', { productId: 2 }, token),
      () => makeRequest('GET', '/api/orders', null, token),
      () => makeRequest('GET', '/api/reviews/product/1', null, token),
      () => makeRequest('GET', '/api/categories', null, token),
      () => makeRequest('GET', '/api/auth/me', null, token)
    ];
    
    // Execute random actions
    for (let i = 0; i < REQUESTS_PER_USER; i++) {
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      const result = await randomAction();
      
      userResults.requests++;
      userResults.responseTimes.push(result.responseTime);
      
      if (result.success) {
        userResults.successful++;
      } else {
        userResults.failed++;
        testResults.errors.push({
          user: userId,
          error: result.error,
          status: result.status
        });
      }
      
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
  } catch (error) {
    console.error(`User ${userId} error:`, error.message);
  }
  
  return userResults;
}

// Run load test
async function runLoadTest() {
  console.log('🚀 Starting Load Test');
  console.log('====================');
  console.log(`Concurrent Users: ${CONCURRENT_USERS}`);
  console.log(`Requests per User: ${REQUESTS_PER_USER}`);
  console.log(`Total Expected Requests: ${CONCURRENT_USERS * REQUESTS_PER_USER}`);
  console.log('');
  
  testResults.startTime = performance.now();
  
  // Create array of user promises
  const userPromises = [];
  for (let i = 1; i <= CONCURRENT_USERS; i++) {
    userPromises.push(simulateUser(i));
  }
  
  // Wait for all users to complete
  const userResults = await Promise.all(userPromises);
  
  testResults.endTime = performance.now();
  
  // Aggregate results
  userResults.forEach(result => {
    testResults.totalRequests += result.requests;
    testResults.successfulRequests += result.successful;
    testResults.failedRequests += result.failed;
    testResults.responseTimes.push(...result.responseTimes);
  });
  
  // Calculate statistics
  const duration = (testResults.endTime - testResults.startTime) / 1000; // seconds
  const requestsPerSecond = testResults.totalRequests / duration;
  const successRate = (testResults.successfulRequests / testResults.totalRequests) * 100;
  
  // Response time statistics
  const responseTimes = testResults.responseTimes.sort((a, b) => a - b);
  const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
  const p50ResponseTime = responseTimes[Math.floor(responseTimes.length * 0.5)];
  const p95ResponseTime = responseTimes[Math.floor(responseTimes.length * 0.95)];
  const p99ResponseTime = responseTimes[Math.floor(responseTimes.length * 0.99)];
  
  // Print results
  console.log('📊 Load Test Results');
  console.log('====================');
  console.log(`Test Duration: ${duration.toFixed(2)} seconds`);
  console.log(`Total Requests: ${testResults.totalRequests}`);
  console.log(`Successful Requests: ${testResults.successfulRequests}`);
  console.log(`Failed Requests: ${testResults.failedRequests}`);
  console.log(`Success Rate: ${successRate.toFixed(2)}%`);
  console.log(`Requests per Second: ${requestsPerSecond.toFixed(2)} RPS`);
  console.log('');
  console.log('⏱️  Response Time Statistics');
  console.log('============================');
  console.log(`Average Response Time: ${avgResponseTime.toFixed(2)}ms`);
  console.log(`50th Percentile (P50): ${p50ResponseTime.toFixed(2)}ms`);
  console.log(`95th Percentile (P95): ${p95ResponseTime.toFixed(2)}ms`);
  console.log(`99th Percentile (P99): ${p99ResponseTime.toFixed(2)}ms`);
  console.log(`Min Response Time: ${Math.min(...responseTimes).toFixed(2)}ms`);
  console.log(`Max Response Time: ${Math.max(...responseTimes).toFixed(2)}ms`);
  
  if (testResults.errors.length > 0) {
    console.log('');
    console.log('❌ Errors Summary');
    console.log('==================');
    const errorCounts = {};
    testResults.errors.forEach(error => {
      const key = `${error.status}: ${error.error}`;
      errorCounts[key] = (errorCounts[key] || 0) + 1;
    });
    
    Object.entries(errorCounts).forEach(([error, count]) => {
      console.log(`${error} (${count} times)`);
    });
  }
  
  // Performance analysis
  console.log('');
  console.log('🎯 Performance Analysis');
  console.log('========================');
  
  if (successRate >= 99) {
    console.log('✅ Excellent: Success rate is very high');
  } else if (successRate >= 95) {
    console.log('✅ Good: Success rate is acceptable');
  } else if (successRate >= 90) {
    console.log('⚠️  Warning: Success rate is below optimal');
  } else {
    console.log('❌ Critical: Success rate is too low');
  }
  
  if (avgResponseTime < 200) {
    console.log('✅ Excellent: Average response time is very fast');
  } else if (avgResponseTime < 500) {
    console.log('✅ Good: Average response time is acceptable');
  } else if (avgResponseTime < 1000) {
    console.log('⚠️  Warning: Average response time is slow');
  } else {
    console.log('❌ Critical: Average response time is too slow');
  }
  
  if (p95ResponseTime < 500) {
    console.log('✅ Excellent: 95th percentile response time is very good');
  } else if (p95ResponseTime < 1000) {
    console.log('✅ Good: 95th percentile response time is acceptable');
  } else if (p95ResponseTime < 2000) {
    console.log('⚠️  Warning: 95th percentile response time is slow');
  } else {
    console.log('❌ Critical: 95th percentile response time is too slow');
  }
  
  // Capacity estimation
  console.log('');
  console.log('📈 Capacity Estimation');
  console.log('=====================');
  
  const maxRPS = requestsPerSecond * 0.8; // 80% of peak for sustainable load
  const estimatedUsers = Math.floor(maxRPS * 10); // Assuming 10 requests per user per minute
  
  console.log(`Estimated Max RPS: ${maxRPS.toFixed(2)}`);
  console.log(`Estimated Max Users: ${estimatedUsers.toLocaleString()}`);
  console.log(`Current Test Load: ${CONCURRENT_USERS} users`);
  
  if (CONCURRENT_USERS < estimatedUsers * 0.1) {
    console.log('💡 Suggestion: System can handle much more load');
  } else if (CONCURRENT_USERS < estimatedUsers * 0.5) {
    console.log('💡 Suggestion: System has good capacity headroom');
  } else if (CONCURRENT_USERS < estimatedUsers) {
    console.log('💡 Suggestion: System is approaching capacity limits');
  } else {
    console.log('⚠️  Warning: System may be at or near capacity limits');
  }
  
  // Recommendations
  console.log('');
  console.log('🔧 Recommendations');
  console.log('==================');
  
  if (successRate < 95) {
    console.log('• Implement better error handling and retry logic');
    console.log('• Add circuit breakers for external services');
    console.log('• Optimize database queries');
  }
  
  if (avgResponseTime > 500) {
    console.log('• Implement caching (Redis) for frequently accessed data');
    console.log('• Optimize database queries and add indexes');
    console.log('• Consider database connection pooling');
  }
  
  if (p95ResponseTime > 1000) {
    console.log('• Implement request queuing and throttling');
    console.log('• Add load balancing for multiple server instances');
    console.log('• Consider database read replicas');
  }
  
  if (requestsPerSecond < 100) {
    console.log('• Optimize application performance');
    console.log('• Consider horizontal scaling');
    console.log('• Implement CDN for static assets');
  }
  
  console.log('');
  console.log('🎉 Load test completed!');
}

// Error handling
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
  process.exit(1);
});

// Run load test
runLoadTest().catch(error => {
  console.error('Load test error:', error);
  process.exit(1);
});
