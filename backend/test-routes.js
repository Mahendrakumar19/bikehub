const express = require('express');

try {
  console.log('Testing route imports...\n');
  
  const authRoutes = require('./routes/auth');
  console.log('✅ auth.js imported successfully');
  
  const bikesRoutes = require('./routes/bikes');
  console.log('✅ bikes.js imported successfully');
  
  const bookingsRoutes = require('./routes/bookings');
  console.log('✅ bookings.js imported successfully');
  
  const usersRoutes = require('./routes/users');
  console.log('✅ users.js imported successfully');
  
  const reviewsRoutes = require('./routes/reviews');
  console.log('✅ reviews.js imported successfully');
  
  console.log('\n✅ All routes exported correctly!\n');
  
  // Check if they're Express routers
  console.log('Checking if routes are Express routers...\n');
  
  const isRouter = (r) => r._router ? '✅ Valid' : '❌ Invalid';
  console.log('auth:', isRouter(authRoutes));
  console.log('bikes:', isRouter(bikesRoutes));
  console.log('bookings:', isRouter(bookingsRoutes));
  console.log('users:', isRouter(usersRoutes));
  console.log('reviews:', isRouter(reviewsRoutes));
  
} catch (error) {
  console.error('❌ ERROR:', error.message);
  process.exit(1);
}
