# Socket.IO Integration Guide

Real-time communication for BikeHub using Socket.IO.

## Overview

Socket.IO enables live updates across all connected clients:
- Bike availability changes instantly
- New bike listings appear for all users
- Booking confirmations update the UI
- Multiple users see same data in real-time

---

## Backend Implementation

### Server Initialization (server.js)

```javascript
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Listen for events from clients
  socket.on('bikeBooked', (data) => {
    // Broadcast to all clients
    io.emit('bikeBooked', {
      bikeId: data.bikeId,
      message: `Bike booked!`
    });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});
```

### Available Events

#### `bikeBooked` Event
Emitted when a bike is successfully booked:

```javascript
// In bookings.js route
const io = req.app.get('io');
io.emit('bikeBooked', {
  bikeId: bike.id,
  bookingId: booking.id,
  bikeName: bike.bike_name
});
```

**Payload:**
```json
{
  "bikeId": 1,
  "bookingId": 101,
  "bikeName": "Mountain Bike"
}
```

#### `bikeAvailabilityChanged` Event
Emitted when bike status updates:

```javascript
io.emit('bikeAvailabilityChanged', {
  bikeId: data.bikeId,
  status: data.status  // 'available', 'unavailable', 'maintenance'
});
```

#### `newBikeListed` Event
Emitted when owner adds new bike:

```javascript
io.emit('newBikeListed', {
  bike: {
    id: 1,
    bike_name: "Mountain Bike",
    price_per_hour: 50,
    location: "Campus",
    ...
  }
});
```

---

## Frontend Implementation

### Connect to Socket.IO

```javascript
// services/socket.js
import io from 'socket.io-client';

const socket = io(import.meta.env.VITE_SOCKET_URL, {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5
});

export default socket;
```

### Listen to Events

```javascript
import socket from '../services/socket';

export default function Browse() {
  const [bikes, setBikes] = useState([]);

  useEffect(() => {
    // Initial load
    fetchBikes();

    // Listen for new bike listings
    socket.on('newBikeListed', (data) => {
      console.log('New bike added:', data.bike);
      setBikes(prev => [data.bike, ...prev]);
    });

    // Listen for bike availability changes
    socket.on('bikeAvailabilityChanged', (data) => {
      console.log('Bike status changed:', data);
      setBikes(prev => prev.map(bike =>
        bike.id === data.bikeId
          ? { ...bike, status: data.status }
          : bike
      ));
    });

    // Cleanup on unmount
    return () => {
      socket.off('newBikeListed');
      socket.off('bikeAvailabilityChanged');
    };
  }, []);

  return (
    // Your component JSX
  );
}
```

### Update on Booking

```javascript
import socket from '../services/socket';

async function handleBooking() {
  try {
    const response = await api.post('/bookings', bookingData);
    
    // Emit booking event to backend
    socket.emit('bikeBooked', {
      bikeId: bookingData.bikeId,
      bookingId: response.data.booking.id,
      bikeName: bikeName
    });
    
    alert('Booking confirmed!');
  } catch (error) {
    console.error('Booking failed:', error);
  }
}
```

---

## Real-World Scenario

### User Flow with Socket.IO

1. **Alice** (bike owner) adds a new bike
   ```
   Alice → Backend: POST /bikes (add bike)
   Backend → All Clients: emit 'newBikeListed'
   Bob's UI: Bike appears instantly
   ```

2. **Bob** (renter) books the bike
   ```
   Bob → Backend: POST /bookings (create booking)
   Backend → All Clients: emit 'bikeBooked'
   Alice sees booking confirmation
   Charlie sees bike as unavailable
   ```

3. **Bike status updates**
   ```
   Alice → Backend: PUT /bikes/1 (set to maintenance)
   Backend → All Clients: emit 'bikeAvailabilityChanged'
   All users: Bike disappears from available list
   ```

---

## Advanced Usage

### Emit to Specific User

```javascript
// Send event only to one socket
socket.to(userId).emit('event', data);
```

### Broadcast Except Sender

```javascript
// Send to all except sender
socket.broadcast.emit('event', data);
```

### Room-Based Events

```javascript
// Join a room (e.g., by location)
socket.join('campus-location');

// Emit only to users in room
io.to('campus-location').emit('bikeBooked', data);

// Leave room
socket.leave('campus-location');
```

### Example: Location-Based Notifications

```javascript
// Backend: When bike added, join location room
socket.join(`location-${bike.location}`);

// Emit to users watching this location
io.to(`location-${bike.location}`).emit('newBikeListed', bike);
```

---

## Connection Management

### Reconnection Logic

```javascript
socket.on('disconnect', () => {
  console.log('Disconnected from server');
  // UI shows offline indicator
});

socket.on('connect', () => {
  console.log('Connected to server');
  // UI shows online indicator
  // Refresh data
});

socket.on('reconnect_attempt', () => {
  console.log('Reconnecting...');
});
```

### Emit with Callback

```javascript
// Client sends event and waits for response
socket.emit('bikeBooked', data, (response) => {
  console.log('Server received:', response);
});

// Server handles with callback
socket.on('bikeBooked', (data, callback) => {
  // Process data
  callback({ success: true });
});
```

---

## Environment Setup

### Backend .env

```env
# Socket.IO CORS configuration
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend .env

```env
VITE_SOCKET_URL=http://localhost:5000
```

---

## Debugging Socket.IO

### Enable Verbose Logging

**Backend:**
```javascript
const io = socketIo(server, {
  // ... cors config
  transports: ['websocket', 'polling']
});

io.on('connection', (socket) => {
  console.log('=== Socket Connected ===');
  console.log('Socket ID:', socket.id);
  console.log('Total connections:', io.engine.clientsCount);
});
```

**Frontend:**
```javascript
const socket = io(VITE_SOCKET_URL, {
  debug: true,
  logger: console,
  logLevel: 'debug'
});

socket.on('connect', () => {
  console.log('✅ Connected with ID:', socket.id);
});

socket.on('error', (error) => {
  console.error('❌ Socket error:', error);
});
```

### Browser DevTools

```javascript
// In browser console to debug
socket.onAny((event, ...args) => {
  console.log(`Event: ${event}`, args);
});
```

---

## Testing Socket.IO Locally

### Test Connection

1. Open browser DevTools
2. Go to Console tab
3. Check for messages showing Socket.IO connected

### Manual Event Testing

```javascript
// Frontend console
socket.emit('testEvent', { message: 'Hello' });

// Backend will receive and log
socket.on('testEvent', (data) => {
  console.log('Received:', data);
});
```

---

## Production Considerations

### Scaling with Multiple Servers

For multi-server deployment, use Redis adapter:

```javascript
const { createAdapter } = require('@socket.io/redis-adapter');
const { createClient } = require('redis');

const pubClient = createClient();
const subClient = pubClient.duplicate();

io.adapter(createAdapter(pubClient, subClient));
```

### Performance Optimization

```javascript
// Only emit to users who care about update
io.to(bikeOwnerId).emit('bookingConfirmed', data);

// Use namespaces for organization
io.of('/bookings').emit('event', data);

// Rate limit emissions
const throttle = require('lodash/throttle');
const emitUpdate = throttle(() => {
  io.emit('update', data);
}, 1000);
```

### Error Handling

```javascript
socket.on('error', (error) => {
  console.error('Socket error:', error);
  // Log to error tracking service
  // Notify user
});

// Handle disconnection gracefully
socket.on('disconnect', () => {
  // Clean up user data
  // Notify other users they're offline
});
```

---

## Troubleshooting

### "Socket failed to connect"

**Solution:**
1. Check backend is running
2. Check FRONTEND_URL in backend .env
3. Check VITE_SOCKET_URL in frontend .env
4. Check firewall/ports

### "CORS error"

**Solution:**
```javascript
// Verify CORS config matches frontend URL
cors: {
  origin: process.env.FRONTEND_URL,  // Must match exactly
  credentials: true
}
```

### "Events not received"

**Solution:**
1. Check `socket.on()` is called before emission
2. Check event name matches exactly
3. Enable debug logging to see events
4. Verify socket connection established

### "Performance issues"

**Solution:**
1. Reduce emission frequency (use throttle/debounce)
2. Emit only to relevant users (rooms)
3. Limit payload size
4. Use binary transport for large data

---

## Summary

Socket.IO enables real-time collaboration:

✅ Instant bike availability updates
✅ Live booking confirmations
✅ New listing notifications
✅ Multi-user simultaneous access
✅ Seamless user experience

With proper implementation, users feel like they're collaborating in real-time!

---

**Socket.IO Integration Complete!**
