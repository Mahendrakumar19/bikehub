#!/usr/bin/env node
const http = require('http');

console.log('\n🔍 BIKE RENTAL PLATFORM - DIAGNOSTIC REPORT\n');
console.log('='.repeat(50) + '\n');

// Test backend endpoints
const endpoints = [
  { method: 'GET', path: '/api/health', desc: 'Health Check' },
  { method: 'POST', path: '/api/auth/login', desc: 'Login', data: { email: '23mcmc12@uohyd.ac.in', password: 'Mahendra@19' } },
  { method: 'POST', path: '/api/auth/register', desc: 'Register', data: { email: 'test@uohyd.ac.in', password: 'Test@123', fullName: 'Test', phone: '9876543210', role: 'renter' } }
];

const testEndpoint = (method, path, data = null) => {
  return new Promise((resolve) => {
    const isPost = method === 'POST';
    const bodyData = isPost && data ? JSON.stringify(data) : null;

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...(isPost && bodyData && { 'Content-Length': bodyData.length })
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => responseData += chunk);
      res.on('end', () => {
        resolve({ status: res.statusCode, success: res.statusCode >= 200 && res.statusCode < 400, data: responseData.substring(0, 100) });
      });
    });

    req.on('error', (error) => {
      resolve({ status: 'ERROR', success: false, error: error.message });
    });

    if (isPost && bodyData) req.write(bodyData);
    req.end();
  });
};

(async () => {
  console.log('BACKEND ENDPOINTS TEST:\n');

  for (const endpoint of endpoints) {
    const result = await testEndpoint(endpoint.method, endpoint.path, endpoint.data);
    const status = result.success ? '✅' : '❌';
    const messagePrefix = `${status} ${endpoint.method} ${endpoint.path}`;
    
    if (result.success) {
      console.log(`${messagePrefix}`);
      console.log(`   Status: ${result.status}`);
    } else {
      console.log(`${messagePrefix}`);
      console.log(`   Status: ${result.status || result.error}`);
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('CONFIGURATION:\n');
  console.log(`Backend URL: http://localhost:5000`);
  console.log(`Frontend URL: http://localhost:5173`);
  console.log(`Database: PostgreSQL - bike_rental_local`);
  console.log(`\nTest User: 23mcmc12@uohyd.ac.in / Mahendra@19\n`);
  console.log('='.repeat(50) + '\n');
})();
