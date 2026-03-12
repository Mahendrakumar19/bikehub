const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db');

dotenv.config();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));

// Database
console.log('Connecting to database...');
db.connect();

// Routes
console.log('Mounting auth routes...');
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Test server OK', routes: ['/api/auth/login', '/api/auth/register'] });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({ error: err.message });
});

// Start server
const PORT = 5001;
server.listen(PORT, () => {
  console.log(`\n✅ Test server running on port ${PORT}`);
  console.log('Available endpoints:');
  console.log('  POST /api/auth/login');
  console.log('  POST /api/auth/register\n');
});

// Keep server running for 10 seconds then exit
setTimeout(() => {
  console.log('Test server shutting down...');
  server.close();
  process.exit(0);
}, 10000);
