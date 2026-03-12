// Main Express server with Socket.IO integration
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const server = http.createServer(app);

// CORS configuration - allow multiple development and production URLs
const corsOptions = {
  origin: function(origin, callback) {
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174',
      'http://192.168.56.1:5173',
      'http://192.168.56.1:5174',
      'https://bikehub-uoh.vercel.app',
      process.env.FRONTEND_URL
    ];
    
    // In development, allow all localhost origins
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1') || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else if (process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

const io = socketIo(server, {
  cors: corsOptions
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors(corsOptions));

// Initialize database connection
db.connect();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/bikes', require('./routes/bikes'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/users', require('./routes/users'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api', require('./routes/sales')); // Buy/Sell module routes

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Listen for bike booking event
  socket.on('bikeBooked', (data) => {
    // Broadcast to all connected clients that a bike has been booked
    io.emit('bikeBooked', {
      bikeId: data.bikeId,
      bookingId: data.bookingId,
      message: `Bike ${data.bikeName} has been booked`
    });
  });

  // Listen for bike availability update
  socket.on('bikeAvailabilityChanged', (data) => {
    io.emit('bikeAvailabilityChanged', {
      bikeId: data.bikeId,
      status: data.status
    });
  });

  // Listen for new bike listing
  socket.on('newBikeListed', (data) => {
    io.emit('newBikeListed', {
      bike: data.bike
    });
  });

  // Handle user disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Make io accessible to routes
app.set('io', io);

module.exports = { app, server, io };
